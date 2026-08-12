const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);
const {
  BadRequestError,
  NotFoundError,
  ServerError,
} = require("../middleware/errors.js");

const getMoneyId = (req, res) => {
  const id = req.user.id,
    info = db
      .prepare("SELECT money FROM user_credits WHERE user_id = ?")
      .get(id);
  if (!info) throw new ServerError("Database Error");
  return res.status(200).json({ success: true, credit: info });
};

const sendMoneyId = (req, res) => {
  const senderId = req.user.id,
    recipientUsername = req.body.username,
    amount = Number(req.body.amount);

  if (!recipientUsername || !Number.isInteger(amount) || amount <= 0) {
    throw new BadRequestError("Invalid amount or recipient");
  }

  const recipient = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(recipientUsername);
  if (!recipient) throw new NotFoundError("Recipient not found");
  if (recipient.id === senderId) {
    throw new BadRequestError("Cannot transfer to yourself");
  }

  const transfer = db.transaction((from, to, amt) => {
    const debit = db
      .prepare(
        "UPDATE user_credits SET money = money - ? WHERE user_id = ? AND money >= ?",
      )
      .run(amt, from, amt);
    if (debit.changes === 0) throw new BadRequestError("Insufficient funds");
    db.prepare(
      "UPDATE user_credits SET money = money + ? WHERE user_id = ?",
    ).run(amt, to);
  });

  // A thrown AppError inside the transaction rolls it back AND propagates out
  // to the central handler — no local catch needed.
  transfer(senderId, recipient.id, amount);

  const updated = db
    .prepare("SELECT money FROM user_credits WHERE user_id = ?")
    .get(senderId);
  return res.status(200).json({
    success: true,
    message: "Transfer complete",
    balance: updated,
  });
};

module.exports = { getMoneyId, sendMoneyId };
