// =============================================================================
//  API CLIENT
//
//  Every network call in this app is defined here and nowhere else. To point
//  the frontend at a different backend, or to rename an endpoint, edit this
//  file only — no component talks to the network directly.
//
//  Requests go to /api/* and Vite forwards them to http://localhost:3000
//  (see vite.config.js). Change the proxy there, not the paths here.
// =============================================================================

const API_BASE = "/api";

/**
 * Thin wrapper over fetch. Parses JSON, and turns a non-2xx response into a
 * thrown Error carrying whatever message the API supplied — so the UI can show
 * the real backend error rather than a generic one.
 */
async function request(path, { method = "GET", body, ...rest } = {}) {
  let res;

  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      ...rest,
    });
  } catch {
    // fetch only rejects on network-level failure
    throw new Error(
      "No response from the API. Is the Node server running on port 3000?",
    );
  }

  const text = await res.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // Non-JSON response — usually an Express HTML error page
      throw new Error(
        res.ok
          ? "The API returned a response this app could not read."
          : `${res.status} ${res.statusText} — the API did not return JSON. Check the route is mounted.`,
      );
    }
  }

  if (!res.ok) {
    throw new Error(
      data?.error || data?.message || `Request failed (${res.status}).`,
    );
  }

  return data;
}

// -----------------------------------------------------------------------------
//  Auth — these two exist in your controllers already
// -----------------------------------------------------------------------------

export const login = (username, password) =>
  request("/login", { method: "POST", body: { username, password } });

export const register = (username, password) =>
  request("/register", { method: "POST", body: { username, password } });

// -----------------------------------------------------------------------------
//  Calculation — implement this route in Node
//
//  Expected request:   { "expression": "12+5*2" }
//  Expected response:  { "result": 22 }
//
//  Adjust the response field below if you return something different.
// -----------------------------------------------------------------------------

export const calculate = (expression) =>
  request("/calculate", { method: "POST", body: { expression } });

// -----------------------------------------------------------------------------
//  Admin — implement when you get to it
//
//  Expected response:  { "users": [ { "id": 1, "username": "alice" } ] }
// -----------------------------------------------------------------------------

export const listUsers = (token) =>
  request("/admin", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      // Authorization: `Bearer ${token}`,
    },
  });
