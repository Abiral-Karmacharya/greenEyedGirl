import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/client.js";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await register(username, password);
      setDone(true);
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="centred">
      <p className="eyebrow">New operator</p>
      <h1 className="title">Create account</h1>
      <p className="lede">Choose a username and password, then sign in with them.</p>

      {error && <div className="note bad">{error}</div>}
      {done && <div className="note good">Account created. Taking you to sign in…</div>}

      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="u">Username</label>
          <input
            id="u"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
          />
        </div>

        <div className="field">
          <label htmlFor="p">Password</label>
          <input
            id="p"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <button className="btn" type="submit" disabled={busy || done}>
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>

      <p className="aside">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
