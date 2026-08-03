// controllers.js
// Import the database connection exported from db.js
const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);
const jwt = require("jsonwebtoken");

const handleLogin = (req, res) => {
  const { username, password } = req.body;

  // Basic validation
  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required." });
  }

  // 1. Write valid SQL syntax with placeholders (?)
  const sql = `SELECT * FROM users WHERE username = ? AND password = ?`;

  try {
    // 2. Prepare the statement and execute .get() with the parameters
    const user = db.prepare(sql).get(username, password);
    if (user) {
      const payload = {
        id: user.id,
        username: user.username,
        role: user.role,
      };
      const token = jwt.sign(payload, process.env.JWT_KEY, {
        expiresIn: "1h",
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

const handleRegister = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required." });
  }

  try {
    const stmt = db.prepare(
      "INSERT INTO users (username, password) VALUES (?, ?)",
    );
    const info = stmt.run(username, password);

    return res.status(201).json({
      success: true,
      message: "User registered successfully!",
      userId: info.lastInsertRowid,
    });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(400).json({ error: "Username already exists." });
    }
    return res.status(500).json({ error: `Database Error: ${err.message}` });
  }
};

const handleAdmin = (req, res) => {
  const authHeader = req.headers["Authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Extract token from "Bearer <TOKEN>"
  const decoded = jwt.verify(token, process.env.JWT_KEY);
  if (decoded.role !== "admin") {
    return res.status(403).json({ success: false, message: "No admin" });
  }
  return res.status(200).json({ success: true, message: "Admin" });
};
// Export controller functions so routes.js can use them
module.exports = {
  handleLogin,
  handleRegister,
  handleAdmin,
};
