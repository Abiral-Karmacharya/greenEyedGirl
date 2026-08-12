# 🩸 Sanguine

A gothic-themed private **pastebin / note-taking** app — React + Vite frontend, Express + SQLite backend.

> ## ⚠️ This is a deliberately vulnerable application
>
> **Sanguine is a security lab, not a real product.** It contains intentional
> vulnerabilities (e.g. plaintext password storage and other planted flaws) for
> self-directed penetration-testing practice.
>
> **Do not:**
> - deploy it on a public server or the open internet
> - use it to store any real, private, or sensitive data
> - reuse any of its auth/storage code in a real project
>
> Run it **locally only**, ideally on an isolated machine or VM.

---

## Stack

| Layer     | Tech                                            |
|-----------|-------------------------------------------------|
| Frontend  | React + Vite, React Router                      |
| Backend   | Node.js + Express                               |
| Database  | SQLite (via `better-sqlite3`)                   |
| Auth      | JWT stored in an httpOnly session cookie        |

The frontend talks to the backend through the **Vite dev proxy** — the browser
calls `/api/*`, and Vite forwards it to the Express server on port `3000`. No
CORS setup needed in development.

---

## Project structure

```
sanguine/
├── node/                 # Express API
│   ├── app.js            # entry point — middleware, routes, server
│   ├── controllers/      # request handlers (auth, notes, admin)
│   ├── routes/           # path → controller mappings
│   ├── middleware/       # auth (JWT cookie verify), role gates
│   ├── db/
│   │   ├── db.js         # SQLite connection + schema (users, notes)
│   │   └── seed.js       # seeds default users
│   └── .env              # secrets (NOT committed — see .env.example)
│
└── react/                # Vite + React frontend
    ├── src/
    │   ├── api.js        # API client + the endpoint contract
    │   ├── AuthContext.jsx
    │   ├── components.jsx
    │   └── pages/        # Auth, Notes, Editor, Admin
    └── vite.config.js    # dev proxy → http://localhost:3000
```

---

## Setup

### Prerequisites
- Node.js (18+ recommended)
- npm

### 1. Backend (`node/`)

```bash
cd node
npm install
```

Create a `.env` file (copy the example and fill it in):

```bash
cp .env.example .env
```

`.env` should contain:

```
JWT_KEY=some-long-random-string-change-me
CLIENT_ORIGIN=http://localhost:5173
PORT=3000
NODE_ENV=development
```

Seed the database with default users:

```bash
node db/seed.js
```

Start the API:

```bash
node app.js
# API listening on http://localhost:3000
```

### 2. Frontend (`react/`)

In a **second terminal**:

```bash
cd react
npm install
npm run dev
# http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## Default credentials

Seeded by `db/seed.js`:

| Username | Password   | Role  |
|----------|------------|-------|
| `admin`  | `password` | admin |
| `guest`  | `guest123` | user  |

You can also register a new account from the login screen.

---

## Usage

- **Register / Login** — create an account or sign in; a session cookie is set on login.
- **Notes (your Ledger)** — create, view, edit, and delete your own private notes.
- **Editor** — write a note's title and contents, then save.
- **Registry (admin only)** — admins can view the list of registered users.

Notes are **private** — every note belongs to the user who created it, and login
is required to access any of them.

### Mock mode (frontend without a backend)

The frontend ships with a mock layer so the UI works before the API is running.
In `react/src/api.js`:

```js
export const USE_MOCK = false;   // true = fake in-browser data, false = real API
```

Set it to `false` (the default for real use) to talk to the Express backend.
When mock mode is on, log in with `admin` / `password`.

---

## API endpoints

| Method | Path                  | Auth      | Purpose                 |
|--------|-----------------------|-----------|-------------------------|
| POST   | `/api/auth/register`  | —         | Create an account       |
| POST   | `/api/auth/login`     | —         | Log in (sets cookie)    |
| POST   | `/api/auth/logout`    | session   | Log out (clears cookie) |
| GET    | `/api/auth/me`        | session   | Current user            |
| GET    | `/api/notes`          | session   | List your notes         |
| GET    | `/api/notes/:id`      | session   | Get one note            |
| POST   | `/api/notes`          | session   | Create a note           |
| PUT    | `/api/notes/:id`      | session   | Update a note           |
| DELETE | `/api/notes/:id`      | session   | Delete a note           |
| GET    | `/api/admin/users`    | admin     | List all users          |

`note = { id, title, content, createdAt, updatedAt }`
`user = { id, username, role }`

---

## License

Released under the [MIT License](./LICENSE). Provided for educational and
security-research purposes only, with no warranty.
