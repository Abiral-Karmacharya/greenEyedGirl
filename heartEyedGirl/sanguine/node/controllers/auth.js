// controllers/auth.js
// Auth handlers — YOU fill in the logic.
// `db` is your better-sqlite3 connection (db.prepare(sql).get()/.run()).

const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// POST /api/auth/register
// Body: { username, password }
const handleRegister = async (req, res) => {
  // note: async now
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter your username and password please",
    });
  }
  try {
    // Hash the password. 10 = salt rounds (cost factor). bcrypt salts automatically.
    const hashedPassword = await bcrypt.hash(password, 10);

    const register = db
      .prepare("INSERT INTO users (username, password) VALUES (?, ?)")
      .run(username, hashedPassword); // store the HASH, not the plaintext

    const credit = db
      .prepare("INSERT INTO user_credits (user_id, money) VALUES (?, ?)")
      .run(register.lastInsertRowid, 0);

    return res.status(200).json({
      success: true,
      message: "You are now registered",
      credit: credit,
    });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(400).json({ error: "Username already exists." });
    }
    return res.status(500).json({ error: `Database Error` });
  }
};

// POST /api/auth/login
// Body: { username, password }
// On success: sign a JWT and set it as an httpOnly cookie (res.cookie).
const handleLogin = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter your username and password please",
    });
  }

  try {
    // Fetch by username ONLY. With hashed passwords you can't match the hash by equality —
    // you verify it separately with bcrypt.compare below.
    const user = db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username);

    // Check the user exists BEFORE touching user.password (else undefined throws).
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    // Compare submitted plaintext against the stored bcrypt hash.
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    // Authenticated — issue the JWT.
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role,
    };
    const token = jwt.sign(payload, process.env.JWT_KEY, { expiresIn: "1h" });

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: { id: user.id, username: user.username },
      token: token,
    });
  } catch (err) {
    return res.status(500).json({ error: `Database Error: ${err.message}` });
  }
};
// POST /api/auth/logout
// Clear the session cookie.
const handleLogout = (req, res) => {
  res.clearCookie("token", { path: "/" });
  return res.status(200).json({ success: true, message: "Logged out" });
};

// GET /api/auth/me
// Returns the current user based on the session cookie.
// (requireAuth middleware attaches req.user before this runs.)
const handleMe = (req, res) => {
  // LAB-ONLY: local decode WITHOUT signature verification (deliberately vulnerable)
  // Does not touch your global auth middleware.
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "No token provided" });
  }

  // jwt.decode() does NOT verify the signature — attacker can forge any claim
  const decoded = jwt.decode(token);

  if (!decoded || !decoded.username) {
    return res.status(400).json({ success: false, message: "Invalid token" });
  }

  const username = decoded.username;

  try {
    // VULNERABLE: forgeable claim interpolated straight into SQL → JWT-carried SQLi
    const sql = `SELECT id, username, role FROM users WHERE username = '${username}'`;
    const user = db.prepare(sql).get();

    if (!user) {
      return res.status(400).json({ success: false, message: "No user found" });
    }
    res.status(200).json({ success: true, message: "User found", user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const handleUpdateProfile = async (req, res) => {
  const { username, password, newPassword, preferences } = req.body;
  const id = req.user.id;

  try {
    // 1. Fetch the current user (was missing entirely)
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // 2. Verify current password before allowing changes
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    // 3. Decide the new password hash (clean logic)
    //    If newPassword given, hash it; otherwise keep the existing hash unchanged.
    let passwordHash = user.password; // default: unchanged
    if (newPassword) {
      passwordHash = await bcrypt.hash(newPassword, 10);
    }

    // 4. Update the core fields (parameterized — no SQLi)
    const result = db
      .prepare("UPDATE users SET username = ?, password = ? WHERE id = ?")
      .run(username ?? user.username, passwordHash, id);

    if (result.changes === 0) {
      return res
        .status(500)
        .json({ success: false, message: "Something went wrong here" });
    }

    // 5. ---- PROTOTYPE POLLUTION SINK ----
    //    Merge caller-supplied preferences into a stored prefs object.
    //    The recursive merge walks whatever keys arrive — including __proto__.
    if (preferences && typeof preferences === "object") {
      merge(userPreferences, preferences); // <-- vulnerable recursive merge
    }

    return res.status(200).json({ success: true, message: "User updated" });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Database error" });
  }
};

// somewhere in scope; userPreferences is an in-memory object (or per-user store)
let userPreferences = {};

// VULNERABLE recursive merge — walks every key, including __proto__.
function merge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      if (!target[key]) target[key] = {};
      merge(target[key], source[key]); // <-- recurses into __proto__ → pollutes Object.prototype
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const admin = (req, res) => {
  const opts = {};
  if (opts.isAdmin) {
    return res.status(200).json({ message: "admin" });
  }
  return res.status(400).json({ message: "you are not admin" });
};
module.exports = {
  handleRegister,
  handleLogin,
  handleLogout,
  handleMe,
  handleUpdateProfile,
  admin,
};
