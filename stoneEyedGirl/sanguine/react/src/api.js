// ============================================================
//  API CLIENT — this file defines the CONTRACT your Express API must match.
//  Every request sends credentials so the httpOnly session cookie flows.
//  Base path is /api, which Vite proxies to http://localhost:3000
// ============================================================

const BASE = "/api";

// Core fetch wrapper: always includes cookies, always parses JSON,
// throws on non-2xx so components can catch and show the message.
async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    // New envelope: { success:false, error:{ code, message } }
    // Fall back through older shapes so this stays robust.
    const errObj = data?.error;
    const message =
      (errObj && typeof errObj === "object" && errObj.message) ||
      (typeof errObj === "string" && errObj) ||
      data?.message ||
      `Request failed (${res.status})`;

    const err = new Error(message);
    err.status = res.status;
    err.code = (errObj && typeof errObj === "object" && errObj.code) || null;
    throw err;
  }

  return data;
}

// ============================================================
//  CONTRACT — the endpoints YOU will build on Express.
//  Shapes are documented next to each call.
// ============================================================

export const api = {
  // --- AUTH ---
  // POST /api/register  { username, password } -> 201 { success, user:{id,username} }
  register: (username, password) =>
    request("/auth/register", {
      method: "POST",
      body: { username, password },
    }),

  // POST /api/login  { username, password } -> 200 { success, user:{id,username,role} }
  // On success your API sets an httpOnly cookie (the session). No token in the body needed.
  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: { username, password },
    }),

  // POST /api/logout -> 200 { success }   (clears the cookie server-side)
  logout: () => request("/auth/logout", { method: "POST" }),

  // GET /api/me -> 200 { user:{id,username,role} }  or 401 if no valid session
  // The frontend calls this on load to know if you're already logged in.
  me: () => request("/auth/me"),

  // --- NOTES (private; require a valid session) ---
  // GET /api/notes -> 200 [ {id,title,content,createdAt,updatedAt}, ... ]
  // GET /api/notes -> { success, notes:[...] }
  listNotes: async () => {
    const data = await request("/notes");
    if (!data.success) {
      alert("Error occured");
    }
    return data.notes;
  },
  // GET /api/notes/:id -> 200 {id,title,content,...}
  getNote: (id) => request(`/notes/${id}`),

  // POST /api/notes  { title, content } -> 201 {id,title,content,...}
  createNote: (title, content) =>
    request("/notes", { method: "POST", body: { title, content } }),

  // PUT /api/notes/:id  { title, content } -> 200 {id,title,content,...}
  updateNote: (id, title, content) =>
    request(`/notes/${id}`, { method: "PUT", body: { title, content } }),

  // DELETE /api/notes/:id -> 200 { success }
  deleteNote: (id) => request(`/notes/${id}`, { method: "DELETE" }),

  getCredit: () => request(`/credit`),

  searchNote: (q) => request(`/note/search?q=${encodeURIComponent(q)}`),

  updateProfile: (data) =>
    request(`/auth/update`, {
      method: "POST",
      body: data,
    }),

  transferCredit: () =>
    request(`/credit`, { method: "POST", body: username, money }),

  // --- ADMIN ---
  // GET /api/admin/users -> 200 [ {id,username,role}, ... ]  (403 if not admin)
  // GET /api/admin/users -> { success, users:[...] }
  adminUsers: async () => {
    const data = await request("/admin/users");
    if (!data.success) {
      alert("Error occured`");
    }
    return data.users;
  },
};

// ============================================================
//  MOCK DATA — data — REMOVE BEFORE CONNECTING REAL API
//  Lets you click through the UI before your backend exists.
//  Flip USE_MOCK to false (or delete this block) once your API is live.
// ============================================================

export const USE_MOCK = false; // data — set to false when your Express API is ready

// data — fake in-browser session + notes so the UI is usable without a backend
const mockState = {
  user: null,
  notes: [
    {
      id: 1,
      title: "welcome.txt", // data
      content:
        "This is a mock note.\nDelete the mock block in api.js once your API works.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: "todo.md", // data
      content:
        "- build the Express API\n- flip USE_MOCK to false\n- remove all `// data` lines",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  nextId: 3,
};

// data — mock credentials: log in with these to preview the app
const MOCK_USER = { id: 99, username: "admin", role: "admin" }; // data
const MOCK_PASSWORD = "password"; // data

// data — mockApi mirrors the real `api` shape so components don't change
export const mockApi = {
  register: async (username) => {
    await delay();
    return { success: true, user: { id: 100, username } };
  },
  login: async (username, password) => {
    await delay();
    if (username === MOCK_USER.username && password === MOCK_PASSWORD) {
      mockState.user = MOCK_USER;
      return { success: true, user: MOCK_USER };
    }
    throw new Error("Invalid credentials."); // data
  },
  logout: async () => {
    await delay();
    mockState.user = null;
    return { success: true };
  },
  me: async () => {
    await delay();
    if (!mockState.user) throw new Error("Not authenticated");
    return { user: mockState.user };
  },
  listNotes: async () => {
    await delay();
    return [...mockState.notes].sort((a, b) => b.id - a.id);
  },
  getNote: async (id) => {
    await delay();
    const n = mockState.notes.find((x) => x.id === Number(id));
    if (!n) throw new Error("Note not found");
    return n;
  },
  createNote: async (title, content) => {
    await delay();
    const note = {
      id: mockState.nextId++,
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockState.notes.push(note);
    return note;
  },
  updateNote: async (id, title, content) => {
    await delay();
    const n = mockState.notes.find((x) => x.id === Number(id));
    if (!n) throw new Error("Note not found");
    n.title = title;
    n.content = content;
    n.updatedAt = new Date().toISOString();
    return n;
  },
  deleteNote: async (id) => {
    await delay();
    mockState.notes = mockState.notes.filter((x) => x.id !== Number(id));
    return { success: true };
  },
  adminUsers: async () => {
    await delay();
    return [MOCK_USER, { id: 1, username: "guest", role: "user" }]; // data
  },
};

function delay(ms = 250) {
  return new Promise((r) => setTimeout(r, ms)); // data — fake network latency
}

// The app imports THIS. When USE_MOCK is false, it uses the real fetch-based api.
export const client = USE_MOCK ? mockApi : api;
