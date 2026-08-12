// routes/auth.js
// Maps URL paths to the auth controller functions.
// Mount this in app.js at /api/auth

const express = require("express");
const router = express.Router();

// requireAuth guards routes that need a valid session.
const { requireAuth } = require("../middleware/middleware.js");
const {
  handleNoteGet,
  handleNoteId,
  updateNoteId,
  createNoteId,
  deleteNoteId,
  fetchNoteDate,
  searchNoteId,
} = require("../controllers/note.js");

router.get("/notes", requireAuth, handleNoteGet);
router.get("/notes/:id", requireAuth, handleNoteId);
router.put("/notes/:id", requireAuth, updateNoteId);
router.post("/notes", requireAuth, createNoteId);
router.delete("/notes/:id", requireAuth, deleteNoteId);
router.get("/note/date/:id", requireAuth, fetchNoteDate);
router.get("/note/search", requireAuth, searchNoteId);

module.exports = router;
