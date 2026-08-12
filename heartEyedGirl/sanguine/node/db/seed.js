// db/seed.js
const db = require(`${__dirname}/db.js`); // this is the DATABASE

// prepare the statement HERE (db.prepare returns the statement that HAS .run)
const seedUser = db.prepare(
  "INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)",
);

seedUser.run("admin", "password", "admin"); // data — default admin/password
seedUser.run("guest", "guest123", "user"); // data — a normal user

console.log("Seeded.");
