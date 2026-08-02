const express = require("express"),
  router = express.Router(),
  path = require("path"),
  { handleLogin, handleRegister } = require(
    `${path.join(__dirname, "../controllers/auth.js")}`,
  );

// Authentication Routes
router.post("/login", handleLogin);
router.post("/register", handleRegister);

module.exports = router;
