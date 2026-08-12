import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { USE_MOCK } from "../api";
import { Seal } from "../components";

export default function Auth() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(username, password);
      else await register(username, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div className="panel" style={{ width: "100%", maxWidth: 420, padding: "2.5rem" }}>
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <Seal size={56} />
          <h1 className="display" style={{ fontSize: "2.6rem", marginTop: "0.5rem" }}>
            Sanguine
          </h1>
          <p style={{ color: "var(--parch-dim)", fontSize: "0.9rem", fontStyle: "italic" }}>
            a place to keep your secrets in ink
          </p>
        </div>

        {USE_MOCK && (
          <div className="notice notice-info">
            Preview mode. Sign in with <strong>admin</strong> / <strong>password</strong>.
          </div>
        )}
        {error && <div className="notice">{error}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="u">Name</label>
            <input id="u" value={username} onChange={(e) => setUsername(e.target.value)}
              autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="p">Passphrase</label>
            <input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"} required />
          </div>
          <button className="btn btn-gilt" style={{ width: "100%" }} disabled={busy}>
            {busy ? "…" : mode === "login" ? "Enter" : "Inscribe"}
          </button>
        </form>

        <hr className="rule" />
        <div style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--parch-dim)" }}>
          {mode === "login" ? "No mark yet? " : "Already inscribed? "}
          <button className="btn-ghost btn" style={{ display: "inline", padding: 0 }}
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create one" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
