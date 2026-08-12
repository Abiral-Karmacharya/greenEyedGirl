// app.js
// Express entry point. Wires middleware, mounts routes, starts the server.

require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { notFound, errorHandler } = require("./middleware/middleware.js");

const app = express();
const PORT = process.env.PORT || 3000;

// --- security & parsing middleware ---
app.use(helmet()); // sensible security headers
app.use(express.json({ limit: "100kb" })); // parse JSON bodies (capped)
app.use(cookieParser()); // read httpOnly session cookie

// CORS: allow the Vite dev frontend and send cookies.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true, // required so the browser sends/receives the cookie
  }),
);

// Basic global rate limit (tighten per-route as needed).
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 300, // requests per window per IP
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
// --- routes ---
app.use("/api/auth", require("./route/auth.js"));
app.use("/api", require("./route/note.js"));
app.use("/api", require("./route/credit.js"));
app.use(notFound);
app.use(errorHandler);

// --- 404 fallback ---
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

app.listen(PORT, () =>
  console.log(`API listening on http://localhost:${PORT}`),
);

module.exports = app;
