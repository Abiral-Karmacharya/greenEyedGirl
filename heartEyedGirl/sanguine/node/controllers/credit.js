const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);
const jwt = require("jsonwebtoken");
const { get } = require("http");
const { send } = require("process");

const getMoneyId = (req, res) => {
  const id = req.user.id;
  const sql = `SELECT money from user_credits where user_id = ?`;
  try {
    const info = db.prepare(sql).get(id);
    return res.status(200).json({ success: true, credit: info });
  } catch (err) {
    return res.status(500).json({ success: false, error: err });
  }
};

const sendMoneyId = (req, res) => {
  const senderId = req.user.id;
  const recipientUsername = req.body.username;
  const amount = Number(req.body.amount);

  // 1. Input validation FIRST — this kills the negative-amount bug
  if (!recipientUsername || !Number.isInteger(amount) || amount <= 0) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid amount or recipient" });
  }

  // 2. Resolve recipient, reject self-transfer
  const recipient = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(recipientUsername);
  if (!recipient) {
    return res
      .status(404)
      .json({ success: false, message: "Recipient not found" });
  }
  if (recipient.id === senderId) {
    return res
      .status(400)
      .json({ success: false, message: "Cannot transfer to yourself" });
  }

  // 3. ATOMIC transfer — this is the TOCTOU protection
  const transfer = db.transaction((from, to, amt) => {
    // Atomic debit: the WHERE clause guards the balance in the SAME statement as the write.
    // If balance < amt, zero rows update → we detect it and abort.
    const debit = db
      .prepare(
        "UPDATE user_credits SET money = money - ? WHERE user_id = ? AND money >= ?",
      )
      .run(amt, from, amt);

    if (debit.changes === 0) {
      throw new Error("INSUFFICIENT_FUNDS"); // rolls back the transaction
    }

    db.prepare(
      "UPDATE user_credits SET money = money + ? WHERE user_id = ?",
    ).run(amt, to);
  });

  // 4. Run it, handle the insufficient-funds abort
  try {
    transfer(senderId, recipient.id, amount);
  } catch (e) {
    if (e.message === "INSUFFICIENT_FUNDS") {
      return res
        .status(400)
        .json({ success: false, message: "Insufficient funds" });
    }
    return res.status(500).json({ success: false, message: "Transfer failed" });
  }

  const updated = db
    .prepare("SELECT money FROM user_credits WHERE user_id = ?")
    .get(senderId);
  res.status(200).json({
    success: true,
    message: "Transfer complete",
    balance: updated,
  });
};

module.exports = { getMoneyId, sendMoneyId };
