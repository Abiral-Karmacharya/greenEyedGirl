// controllers/auth.js
// Auth handlers — YOU fill in the logic.
// `db` is your better-sqlite3 connection (db.prepare(sql).get()/.run()).

const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);
const jwt = require("jsonwebtoken");

// POST /api/auth/register
// Body: { username, password }
const handleRegister = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter your username and password please",
    });
  }
  try {
    const register = db
      .prepare("INSERT INTO users (username, password) VALUES (?, ?)")
      .run(username, password);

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
const handleLogin = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter your username and password please",
    });
  }

  try {
    // SAFE: ? placeholders — values are bound as data, never parsed as SQL
    const user = db
      .prepare("SELECT * FROM users WHERE username = ? AND password = ?")
      .get(username, password);

    if (user) {
      const payload = {
        id: user.id,
        username: user.username,
        role: user.role,
      };
      const token = jwt.sign(payload, process.env.JWT_KEY, {
        expiresIn: "1h",
      });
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
    } else {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials." });
    }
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
  console.log(username);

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

module.exports = {
  handleRegister,
  handleLogin,
  handleLogout,
  handleMe,
};
