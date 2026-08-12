// middleware/auth.js
// Session verification via httpOnly JWT cookie + role-based access.
// This is the SECURE reference implementation.

const jwt = require("jsonwebtoken");

// Name of the cookie your login handler sets. Keep it consistent everywhere.
const COOKIE_NAME = "token";

// requireAuth — blocks the request unless a valid session cookie is present.
// On success, attaches the decoded user to req.user for downstream handlers.
function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies[COOKIE_NAME];

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    // Pin the algorithm — never let the token dictate it (prevents alg:none / confusion).
    const decoded = jwt.verify(token, process.env.JWT_KEY, {
      algorithms: ["HS256"],
    });

    // Only carry forward the fields you trust from the token.
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };
    return next();
  } catch (err) {
    // Expired, tampered, or malformed — treat all as unauthenticated.
    // return res.status(401).json({ error: "Invalid or expired session" });
    console.log(err);
    return res.status(401).json({ error: JSON.stringify(err) });
  }
}

// requireAdmin — use AFTER requireAuth. Gates admin-only routes.
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  return next();
}

// Helper your LOGIN handler can import to set the cookie consistently.
// Usage in handleLogin:  setSessionCookie(res, { id, username, role });
function setSessionCookie(res, payload) {
  const token = jwt.sign(payload, process.env.JWT_KEY, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // JS can't read it (blocks XSS token theft)
    sameSite: "lax", // CSRF mitigation for top-level nav
    secure: process.env.NODE_ENV === "production", // HTTPS-only in prod; off for local http
    maxAge: 60 * 60 * 1000, // 1h, matches token expiry
    path: "/",
  });
}

// Helper your LOGOUT handler can import.
function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

module.exports = {
  requireAuth,
  requireAdmin,
  setSessionCookie,
  clearSessionCookie,
  COOKIE_NAME,
};
