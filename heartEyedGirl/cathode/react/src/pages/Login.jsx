import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = await login(username, password);
      if (data.success && data.token) {
        document.cookie = `token=${data.token}; path=/; SameSite=Lax`;
      } else {
        alert(data.error || "Login failed");
      }
      signIn(data.user ?? { username });
      navigate("/calculator", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="centred">
      <p className="eyebrow">Terminal access</p>
      <h1 className="title">Sign in</h1>
      <p className="lede">
        Enter your credentials to reach the calculating terminal.
      </p>

      {error && <div className="note bad">{error}</div>}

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
            autoComplete="current-password"
          />
        </div>

        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>

      <p className="aside">
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </div>
  );
}
