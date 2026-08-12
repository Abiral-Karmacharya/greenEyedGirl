// routes/auth.js
// Maps URL paths to the auth controller functions.
// Mount this in app.js at /api/auth

const express = require("express");
const router = express.Router();

const {
  handleRegister,
  handleLogin,
  handleLogout,
  handleMe,
  handleUpdateProfile,
  admin,
} = require("../controllers/auth.js");

// requireAuth guards routes that need a valid session.
const { requireAuth, requireAdmin } = require("../middleware/middleware.js");

// --- public ---
router.post("/register", handleRegister);
router.post("/login", handleLogin);

// --- session required ---
router.post("/logout", requireAuth, handleLogout);
router.get("/me", requireAuth, handleMe);
router.post("/update", requireAuth, handleUpdateProfile);
router.get("/admin", admin);
module.exports = router;
