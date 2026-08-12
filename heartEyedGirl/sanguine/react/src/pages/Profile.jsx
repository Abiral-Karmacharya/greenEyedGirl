import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { client } from "../api";

// Profile page — "Your Dossier" in the Sanguine ledger.
// Reads identity from /api/auth/me and lets the holder amend their record.
// The `preferences` object in the update form is the intended feature surface
// (personal customization) — send it as a nested object for partial updates.
export default function Profile() {
  const navigate = useNavigate();

  const [me, setMe] = useState(null); // { id, username, role }
  const [loadErr, setLoadErr] = useState("");

  // amend-record form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState(""); // current (required to amend)
  const [newPassword, setNewPassword] = useState(""); // optional
  const [theme, setTheme] = useState("crimson"); // a real preference
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null); // { kind, text }

  useEffect(() => {
    (async () => {
      try {
        const data = await client.me(); // GET /api/auth/me (parsed)
        setMe(data.user);
        setUsername(data.user?.username ?? "");
      } catch (e) {
        setLoadErr(e.message);
      }
    })();
  }, []);

  async function amend() {
    setMsg(null);
    if (!password) {
      return setMsg({
        kind: "err",
        text: "Enter your current password to seal changes.",
      });
    }
    setSaving(true);
    try {
      // preferences sent as a nested object → partial-update merge on the server
      await client.updateProfile({
        username: username,
        password: password,
        newPassword: newPassword || null,
        preferences: { theme, display: { compact: false } },
      });
      setMsg({ kind: "ok", text: "Record amended and sealed." });
      setPassword("");
      setNewPassword("");
    } catch (e) {
      setMsg({ kind: "err", text: e.message });
    } finally {
      setSaving(false);
    }
    ``;
  }

  if (loadErr) {
    return (
      <div className="pf-wrap">
        <div className="pf-notice">{loadErr}</div>
      </div>
    );
  }
  if (!me) {
    return (
      <div className="pf-wrap">
        <div className="pf-loading display">Unsealing dossier&hellip;</div>
        <ProfileStyles />
      </div>
    );
  }

  const initial = (me.username || "?").charAt(0).toUpperCase();

  return (
    <div className="pf-wrap">
      {/* ── Dossier header: the signature identity crest ── */}
      <section className="pf-crest">
        <div className="pf-sigil" aria-hidden>
          <svg viewBox="0 0 120 120" width="96" height="96">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="#3a0f16"
              stroke="#c9a34e"
              strokeWidth="1.5"
            />
            <circle
              cx="60"
              cy="60"
              r="44"
              fill="none"
              stroke="#8a7134"
              strokeWidth="0.8"
            />
            <text
              x="60"
              y="74"
              textAnchor="middle"
              fontFamily="serif"
              fontSize="42"
              fill="#c9a34e"
            >
              {initial}
            </text>
          </svg>
        </div>
        <div className="pf-crest-meta">
          <span className="pf-eyebrow mono">
            DOSSIER &middot; NO. {String(me.id).padStart(4, "0")}
          </span>
          <h1 className="pf-name display">{me.username}</h1>
          <span
            className={`pf-role mono ${me.role === "admin" ? "is-admin" : ""}`}
          >
            {me.role === "admin" ? "&#9670; WARDEN" : "BEARER"}
          </span>
        </div>
      </section>

      <hr className="pf-rule" />

      {/* ── Record facts ── */}
      <section className="pf-facts">
        <Fact label="Ledger ID" value={`#${me.id}`} />
        <Fact label="Name on record" value={me.username} />
        <Fact label="Standing" value={me.role} />
      </section>

      {/* ── Amend record ── */}
      <section className="pf-amend">
        <span className="pf-eyebrow mono">AMEND YOUR RECORD</span>
        <div className="pf-grid">
          <Field label="Name on record">
            <input
              className="pf-input mono"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </Field>

          <Field label="New passphrase (optional)">
            <input
              className="pf-input mono"
              type="password"
              placeholder="leave blank to keep"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>

          <Field label="Sigil hue">
            <select
              className="pf-input mono"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="crimson">Crimson</option>
              <option value="gilt">Gilt</option>
              <option value="ash">Ash</option>
            </select>
          </Field>

          <Field label="Current passphrase (to seal)">
            <input
              className="pf-input mono"
              type="password"
              placeholder="required"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && amend()}
            />
          </Field>
        </div>

        <div className="pf-actions">
          <button className="btn btn-gilt" onClick={amend} disabled={saving}>
            {saving ? "Sealing\u2026" : "Seal changes"}
          </button>
          <button className="btn btn-ghost" onClick={() => navigate("/")}>
            Back to ledger
          </button>
        </div>

        {msg && (
          <p
            className={`pf-msg mono ${msg.kind === "ok" ? "is-ok" : "is-err"}`}
          >
            {msg.text}
          </p>
        )}
      </section>

      <ProfileStyles />
    </div>
  );
}

function Fact({ label, value }) {
  return (
    <div className="pf-fact">
      <span className="pf-fact-label mono">{label}</span>
      <span className="pf-fact-value mono">{value}</span>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="pf-field">
      <span className="pf-field-label mono">{label}</span>
      {children}
    </label>
  );
}

function ProfileStyles() {
  return (
    <style>{`
      .pf-wrap { max-width: 720px; margin: 0 auto; padding: 2.5rem 2rem 4rem; }
      .pf-loading { text-align: center; padding: 4rem; color: var(--parch-dim, #8a8175); font-size: 2rem; }
      .pf-notice {
        margin: 2rem auto; max-width: 520px; padding: 1rem 1.2rem;
        border: 1px solid #c96a5f; border-radius: 8px; color: #d98b82;
        background: rgba(201,106,95,0.06);
      }

      .pf-crest { display: flex; align-items: center; gap: 1.5rem; }
      .pf-sigil { flex-shrink: 0; filter: drop-shadow(0 0 14px rgba(201,163,78,0.25)); }
      .pf-crest-meta { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
      .pf-eyebrow { font-size: 0.66rem; letter-spacing: 0.24em; color: var(--gilt, #c9a34e); opacity: 0.85; }
      .pf-name {
        font-size: 2.8rem; line-height: 1.05; margin: 0.1rem 0;
        color: var(--parch, #e8e2d4);
        overflow: hidden; text-overflow: ellipsis;
      }
      .pf-role {
        font-size: 0.7rem; letter-spacing: 0.18em;
        color: var(--parch-dim, #8a8175);
        border: 1px solid rgba(138,129,117,0.4); border-radius: 999px;
        padding: 0.15rem 0.6rem; width: fit-content;
      }
      .pf-role.is-admin { color: var(--gilt, #c9a34e); border-color: var(--gilt, #c9a34e); }

      .pf-rule {
        border: none; height: 1px; margin: 2rem 0;
        background: linear-gradient(90deg, var(--gilt, #c9a34e), transparent);
        opacity: 0.5;
      }

      .pf-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2.5rem; }
      .pf-fact {
        display: flex; flex-direction: column; gap: 0.3rem;
        padding: 0.9rem 1rem;
        background: var(--ground-2, #171410);
        border-left: 2px solid rgba(201,163,78,0.4);
        border-radius: 0 6px 6px 0;
      }
      .pf-fact-label { font-size: 0.6rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--parch-dim, #8a8175); }
      .pf-fact-value { font-size: 0.95rem; color: var(--gilt, #c9a34e); }

      .pf-amend { display: flex; flex-direction: column; gap: 1rem; }
      .pf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 0.5rem; }
      .pf-field { display: flex; flex-direction: column; gap: 0.35rem; }
      .pf-field-label { font-size: 0.62rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--parch-dim, #8a8175); }
      .pf-input {
        width: 100%; box-sizing: border-box;
        background: rgba(0,0,0,0.3);
        border: 1px solid rgba(201,163,78,0.28);
        border-radius: 6px; padding: 0.55rem 0.7rem;
        color: var(--parch, #e8e2d4); font-size: 0.9rem;
        transition: border-color .2s ease, box-shadow .2s ease;
      }
      .pf-input:focus {
        outline: none; border-color: var(--gilt, #c9a34e);
        box-shadow: 0 0 0 3px rgba(201,163,78,0.15);
      }

      .pf-actions { display: flex; gap: 0.7rem; margin-top: 0.8rem; align-items: center; }

      .pf-msg { margin: 0.4rem 0 0; font-size: 0.78rem; }
      .pf-msg.is-ok { color: var(--gilt, #c9a34e); }
      .pf-msg.is-err { color: #c96a5f; }

      @media (max-width: 560px) {
        .pf-facts { grid-template-columns: 1fr; }
        .pf-grid { grid-template-columns: 1fr; }
        .pf-name { font-size: 2.1rem; }
      }
    `}</style>
  );
}
