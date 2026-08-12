const { Server } = require("http");

// controllers/auth.js
const path = require("path"),
  db = require(`${path.join(__dirname, "../db/db.js")}`),
  jwt = require("jsonwebtoken"),
  bcrypt = require("bcrypt"),
  {
    BadRequestError,
    UnauthorizedError,
    ServerError,
    NotFoundError,
    ForbiddenError,
  } = require("../middleware/errors.js");

// POST /api/auth/register
const handleRegister = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    throw new BadRequestError("Enter your username and password please");
  }

  const hashedPassword = await bcrypt.hash(password, 10),
    register = db
      .prepare("INSERT INTO users (username, password) VALUES (?, ?)")
      .run(username, hashedPassword);

  if (!hashedPassword) throw new ServerError("Registration Error");
  db.prepare("INSERT INTO user_credits (user_id, money) VALUES (?, ?)").run(
    register.lastInsertRowid,
    0,
  );

  return res
    .status(201)
    .json({ success: true, message: "You are now registered" });
};

// POST /api/auth/login
const handleLogin = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    throw new BadRequestError("Enter your username and password please");
  }

  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);

  // Same message whether the user is missing or the password is wrong — no enumeration.
  if (!user) throw new UnauthorizedError("Invalid credentials");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new UnauthorizedError("Invalid credentials");

  const payload = { id: user.id, username: user.username, role: user.role },
    token = jwt.sign(payload, process.env.JWT_KEY, { expiresIn: "1h" });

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
  });
};

// POST /api/auth/logout
const handleLogout = (req, res) => {
  res.clearCookie("token", { path: "/" });
  return res.status(200).json({ success: true, message: "Logged out" });
};

// GET /api/auth/me
const handleMe = (req, res) => {
  const id = req.user.id,
    user = db
      .prepare("SELECT id, username, role FROM users WHERE id = ?")
      .get(id);

  if (!user) throw new NotFoundError("User not found");
  return res.status(200).json({ success: true, message: "User found", user });
};

const handleUpdateProfile = async (req, res) => {
  const { username, password, newPassword, preferences } = req.body,
    id = req.user.id,
    user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);

  if (!user) throw new NotFoundError("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new UnauthorizedError("Invalid credentials");

  let passwordHash = user.password;
  if (newPassword) passwordHash = await bcrypt.hash(newPassword, 10);

  db.prepare("UPDATE users SET username = ?, password = ? WHERE id = ?").run(
    username ?? user.username,
    passwordHash,
    id,
  );

  // Merge is now PP-safe (guarded merge). NOTE: userPreferences is still a
  // process-global — see the data-isolation flag. Fix storage before shipping.
  if (preferences && typeof preferences === "object") {
    merge(userPreferences, preferences);
  }

  return res.status(200).json({ success: true, message: "User updated" });
};

let userPreferences = {};
const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function merge(target, source) {
  for (const key in source) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
    if (DANGEROUS_KEYS.has(key)) continue;

    if (typeof source[key] === "object" && source[key] !== null) {
      if (!target[key] || typeof target[key] !== "object") target[key] = {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const admin = (req, res) => {
  if (req.user.role === "admin") {
    return res.status(200).json({ success: true, message: "admin" });
  }
  throw new ForbiddenError("You are not admin");
};

module.exports = {
  handleRegister,
  handleLogin,
  handleLogout,
  handleMe,
  handleUpdateProfile,
  admin,
};
