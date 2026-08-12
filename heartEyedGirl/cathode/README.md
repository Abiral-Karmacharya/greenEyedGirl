# CATHODE

Frontend for **heartEyedGirl** — an intentionally vulnerable practice application.

> ⚠️ Local use only. Do not deploy this anywhere reachable from the internet.

Vite + React. Plum-phosphor CRT: cream glow on deep plum, serif display against a
monospace body, and a paper tape that prints each calculation like a desk adding
machine.

---

## Running it

Sit this folder next to your `node` folder:

```
project/
├── node/          your Express API  (port 3000)
└── react/         this              (port 5000)
```

Then:

```bash
cd react
npm install
npm run dev
```

Open http://localhost:5000 with the API already running on port 3000.

### Testing through Burp

Chrome bypasses the proxy for literal `localhost`, so requests never reach Burp.
Either browse to `http://localhost.:5000/` (note the trailing dot), or uncomment
`host` and `allowedHosts` in `vite.config.js` and add a name to `/etc/hosts`.

---

## How the API is wired

Every network call lives in **`src/api/client.js`** and nowhere else. No component
talks to the network directly, so changing an endpoint means editing one file.

Requests go to `/api/*`, and Vite forwards them to `http://localhost:3000` — see
the proxy block in `vite.config.js`. Because the browser only ever talks to port
5000, there is no CORS to configure.

**If your Express routes are mounted at the root** (`app.use("/", authRoutes)`
rather than `app.use("/api", authRoutes)`), uncomment the `rewrite` line in
`vite.config.js`.

### Endpoints this expects

| Endpoint          | Status   | Request                  | Response                                 |
| ----------------- | -------- | ------------------------ | ---------------------------------------- |
| `POST /login`     | ✅ built | `{ username, password }` | `{ success, user: { id, username } }`    |
| `POST /register`  | ✅ built | `{ username, password }` | `{ success, userId }`                    |
| `POST /calculate` | ✅ build | `{ expression }`         | `{ success, expression,  result }`       |
| `GET /admin/`     | ✅ build | —                        | `{ success, users: [{ id, username }] }` |

The two unbuilt routes will show the API's real error in the interface until they
exist — nothing is mocked. Adjust the shapes in `client.js` if you return
something different.

---

## Notes on behaviour

**No mathematics happens in this app.** The keypad composes an expression string
and posts it to the server; the result comes back over the wire. That is
deliberate — the evaluation belongs to the API.

**The tape is client-side.** Results are kept in `localStorage` under
`cathode.tape` and survive a refresh. Clearing it is the "tear off tape" button.

**Admin access is decided in the browser**, from the username held in
`localStorage` under `cathode.user`. That is a property of this application worth
paying attention to rather than a detail to fix in passing.

---

## Setting up the .env

**.env**: Just keep the JWT_KEY=**SECRET_CODE** in the .env file.

---

## Layout

```
src/
├── api/client.js          every endpoint, one file
├── auth/AuthContext.jsx   session + tape state
├── pages/                 Login · Register · Calculator · Admin
├── App.jsx                routing and the monitor frame
└── styles.css             the whole CRT
```
