// db/db.js
// Sets up (and exports) a single SQLite connection for the whole app.
// Using better-sqlite3: synchronous, simple, perfect for a small lab app.
//   npm install better-sqlite3

const path = require("path");
const Database = require("better-sqlite3");

// The .db file lives next to this file. It's created automatically on first run.
const dbPath = path.join(__dirname, "pastebin.db");
const db = new Database(dbPath);

// Recommended pragmas for a small app:
// WAL = better read/write concurrency; foreign_keys = enforce relational links!
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ---- SCHEMA ----
// All secondary tables link back to users(id) via Foreign Keys
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,                    -- plaintext ON PURPOSE (vuln lab)
    role     TEXT NOT NULL DEFAULT 'user',     -- 'user' | 'admin'
    api_key  TEXT UNIQUE                       -- Direct API key column
  );

  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,               -- owner: links to users.id
    title      TEXT    NOT NULL DEFAULT 'untitled',
    content    TEXT    NOT NULL DEFAULT '',
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_credits (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    money   REAL NOT NULL DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// ---- SEED (data — remove before shipping) ----
// Creates a default admin so you can log in immediately.
// Because password is plaintext (the whole point of the lab), this is fine here.
const seedAdmin = db.prepare(
  "INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)",
);

module.exports = db;
