const path = require("path"),
  db = require(`${path.join(__dirname, "../db/db.js")}`),
  { NotFoundError } = require("../middleware/errors.js");

const handleNoteGet = (req, res) => {
  const id = req.user.id,
    notes = db
      .prepare(
        "SELECT id, title, content, updated_at FROM notes WHERE user_id = ?",
      )
      .all(id);
  return res.status(200).json({ success: true, notes });
};

const handleNoteId = (req, res) => {
  const noteId = req.params.id,
    userId = req.user.id,
    note = db
      .prepare(
        "SELECT id, title, content, updated_at FROM notes WHERE id = ? AND user_id = ?",
      )
      .get(noteId, userId);

  if (!note) throw new NotFoundError("Note not found");
  return res.status(200).json({ success: true, note });
};

// FIXED: scoped the UPDATE to the owner (was editable by anyone).
const updateNoteId = (req, res) => {
  const noteId = req.params.id,
    userId = req.user.id,
    { title, content } = req.body,
    info = db
      .prepare(
        `UPDATE notes SET title = ?, content = ?, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`,
      )
      .run(title, content, noteId, userId);

  if (info.changes === 0) throw new NotFoundError("Note not found");

  const note = db
    .prepare(
      "SELECT id, title, content, updated_at FROM notes WHERE id = ? AND user_id = ?",
    )
    .get(noteId, userId);
  return res.status(200).json({ success: true, note });
};

const createNoteId = (req, res) => {
  const { title, content } = req.body,
    userId = req.user.id,
    info = db
      .prepare("INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)")
      .run(userId, title, content);
  return res
    .status(201)
    .json({ success: true, message: { id: info.lastInsertRowid } });
};

// FIXED: scoped the DELETE to the owner (was deletable by anyone).
const deleteNoteId = (req, res) => {
  const noteId = req.params.id,
    userId = req.user.id,
    info = db
      .prepare("DELETE FROM notes WHERE id = ? AND user_id = ?")
      .run(noteId, userId);

  if (info.changes === 0) throw new NotFoundError("Note not found");
  return res
    .status(200)
    .json({ success: true, message: "The note has been deleted." });
};

// FIXED: scoped to owner.
const fetchNoteDate = (req, res) => {
  const noteId = req.params.id,
    userId = req.user.id,
    info = db
      .prepare("SELECT created_at FROM notes WHERE id = ? AND user_id = ?")
      .get(noteId, userId);

  if (!info) throw new NotFoundError("Note not found");
  return res.status(200).json({ success: true, date: info });
};

// Already parameterized and user-scoped — good. Kept `query` reflection:
// this is data, not HTML. XSS risk is on the RENDER side (React escapes by
// default). Only unsafe if the frontend dangerouslySetInnerHTML's it.
const searchNoteId = (req, res) => {
  const id = req.user.id,
    q = req.query.q || "",
    term = `%${q}%`,
    notes = db
      .prepare(
        `SELECT id, title, content, updated_at FROM notes
       WHERE user_id = ? AND (title LIKE ? OR content LIKE ?)`,
      )
      .all(id, term, term);
  return res.status(200).json({ success: true, query: q, notes });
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
