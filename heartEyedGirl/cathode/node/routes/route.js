const express = require("express"),
  router = express.Router(),
  path = require("path"),
  { handleLogin, handleRegister, handleAdmin } = require(
    `${path.join(__dirname, "../controllers/auth.js")}`,
  ),
  handleCalculate = require(
    `${path.join(__dirname, "../controllers/calculator.js")}`,
  );

// Authentication Routes
router.post("/login", handleLogin);
router.post("/register", handleRegister);
router.post("/calculate", handleCalculate);
router.get("/admin", handleAdmin);

module.exports = router;
