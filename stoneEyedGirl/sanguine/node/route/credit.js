const express = require("express");
const router = express.Router();

const { getMoneyId, sendMoneyId } = require("../controllers/credit.js");

const { requireAuth } = require("../middleware/middleware.js");

// --- public ---
router.get("/credit", requireAuth, getMoneyId);
router.post("/credit", requireAuth, sendMoneyId);

module.exports = router;
