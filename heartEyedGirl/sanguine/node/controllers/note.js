const path = require("path");
const db = require(`${path.join(__dirname, "../db/db.js")}`);

const handleNoteGet = (req, res) => {
  const id = req.user.id;
  const sql = `SELECT id, title, content, updated_at FROM notes WHERE user_id = ?`;
  try {
    const notes = db.prepare(sql).all(id);
    return res.status(200).json({ success: true, notes }); // ← object wrapping the array
  } catch (err) {
    return res.status(500).json({ success: false, error: "Error occurred" });
  }
};

const handleNoteId = (req, res) => {
  const id = req.params.id;
  const sql = `SELECT id, title, content, updated_at FROM notes WHERE id = ${id}`;
  try {
    const note = db.prepare(sql).get();
    return res.status(200).json(note);
  } catch (err) {
    return res.status(200).json({ success: false, error: "Error occured" });
  }
};

const updateNoteId = (req, res) => {
  const id = req.params.id;
  const { title, content } = req.body;
  const sql = `UPDATE notes
             SET title = ?, content = ?, updated_at = datetime('now')
             WHERE id = ?`;
  try {
    const info = db.prepare(sql).run(title, content, id); // .run() for writes

    if (info.changes === 0) {
      return res.status(404).json({ success: false, error: "Note not found" });
    }

    // return the updated note so the frontend gets the fresh data
    const note = db
      .prepare("SELECT id, title, content, updated_at FROM notes WHERE id = ?")
      .get(id);

    return res.status(200).json(note);
  } catch (err) {
    return res.status(500).json({ success: false, error: "Error occurred" });
  }
};

const createNoteId = (req, res) => {
  const { title, content } = req.body;
  const userId = req.user.id;

  const sql = db.prepare(
    "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
  );

  try {
    const info = sql.run(userId, title, content); // info created here
    const newId = info.lastInsertRowid; // ← NOW read it, after it exists

    return res.status(201).json({
      success: true,
      message: { id: newId },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Error occurred" });
  }
};

const deleteNoteId = (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM notes WHERE id = ?";
  try {
    const info = db.prepare(sql).run(id);
    return res
      .status(200)
      .json({ success: true, message: "The note has deleted." });
  } catch (err) {
    return res.status(500).json({ success: false, error: err });
  }
};

const fetchNoteDate = (req, res) => {
  const id = req.params.id;
  const sql = "SELECT created_at from notes where id = ?";
  try {
    const info = db.prepare(sql).get(id);
    if (!info) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }
    return res.status(200).json({ success: true, date: info });
  } catch (err) {
    return res.status(500).json({ success: false, error: err });
  }
};

const searchNoteId = (req, res) => {
  const id = req.user.id; // fixed: req.user, not req.users
  const q = req.query.q || ""; // the search term from the URL

  const sql = `
    SELECT id, title, content, updated_at
    FROM notes
    WHERE user_id = ? AND (title LIKE ? OR content LIKE ?)
  `;
  try {
    const term = `%${q}%`; // LIKE wildcard, passed as a PARAM (no SQLi)
    const notes = db.prepare(sql).all(id, term, term);
    return res.status(200).json({
      success: true,
      query: q, // ← reflect the query back (this is the XSS-relevant field)
      notes,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Error occurred" });
  }
};

module.exports = {
  handleNoteGet,
  handleNoteId,
  updateNoteId,
  createNoteId,
  deleteNoteId,
  fetchNoteDate,
  searchNoteId,
};
