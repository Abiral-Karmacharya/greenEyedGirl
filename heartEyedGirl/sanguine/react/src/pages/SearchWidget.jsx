import { useState, useRef, useEffect } from "react";
import { client } from "../api";

// Gothic "divination" search bar for Sanguine.
// -----------------------------------------------------------------------------
// This is your REFLECTED-XSS plant. The API round-trip is harmless on its own;
// the vulnerability is ENTIRELY in HOW you render the reflected query below.
// Two render modes are provided and clearly marked. Pick ONE:
//
//   SAFE      -> {results.query}                          (React escapes it)
//   VULNERABLE-> dangerouslySetInnerHTML={{__html: ...}}  (renders raw HTML => XSS)
//
// Expected API (you set this up):
//   client.search(q) -> parsed JSON, e.g.
//   { success: true, query: "<reflected>", results: [ { id, title, snippet } ] }
// -----------------------------------------------------------------------------

// Flip this to switch the render mode. false = safe, true = the planted vuln.
const REFLECT_RAW_HTML = true;

export default function SearchBar() {
  const [q, setQ] = useState("");
  const [data, setData] = useState(null); // { query, results }
  const [state, setState] = useState("idle"); // idle | loading | done | error
  const [msg, setMsg] = useState("");
  const inputRef = useRef(null);

  async function scry() {
    const term = q.trim();
    if (!term) return;
    setState("loading");
    setMsg("");
    try {
      const res = await client.searchNote(term); // parsed JSON; throws on error
      setData({ query: res?.query ?? term, results: res?.notes ?? [] });
      setState("done");
    } catch (e) {
      setMsg(e.message || "The scrying glass clouded over.");
      setState("error");
    }
  }

  // keyboard: "/" focuses the bar, Escape clears
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        setQ("");
        setData(null);
        setState("idle");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="scry">
      <div className={`scry-field ${state === "loading" ? "is-loading" : ""}`}>
        <span className="scry-glyph mono" aria-hidden>
          &#8757;
        </span>
        <input
          ref={inputRef}
          className="scry-input mono"
          placeholder="Scry the ledger&hellip;"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && scry()}
          aria-label="Search"
        />
        <kbd className="scry-kbd mono" aria-hidden>
          /
        </kbd>
        <button
          className="scry-go"
          onClick={scry}
          disabled={state === "loading"}
          aria-label="Search"
        >
          {state === "loading" ? "&hellip;" : "Scry"}
        </button>
      </div>

      {state === "error" && <p className="scry-msg is-err mono">{msg}</p>}

      {state === "done" && data && (
        <div className="scry-results">
          <p className="scry-echo mono">
            Results for: {/* ================= RENDER MODE ================= */}
            {REFLECT_RAW_HTML ? (
              // VULNERABLE: reflected query injected as raw HTML.
              // Fires payloads like:  ?q=<img src=x onerror=alert(document.cookie)>
              <span dangerouslySetInnerHTML={{ __html: data.query }} />
            ) : (
              // SAFE: React escapes it -> renders as inert text.
              <span className="scry-term">{data.query}</span>
            )}
            {/* =============================================== */}
          </p>

          {data.results.length === 0 ? (
            <p className="scry-empty mono">
              The ledger holds nothing by that name.
            </p>
          ) : (
            <ul className="scry-list">
              {data.results.map((r) => (
                <li key={r.id} className="scry-item">
                  <span className="scry-title mono">
                    {r.title || "untitled"}
                  </span>
                  {r.snippet && (
                    <span className="scry-snip mono">{r.snippet}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <style>{`
        .scry { width: 100%; max-width: 460px; }

        .scry-field {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.4rem 0.4rem 0.4rem 0.85rem;
          background:
            linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.15));
          border: 1px solid rgba(201,163,78,0.35);
          border-radius: 999px;
          transition: border-color .25s ease, box-shadow .25s ease;
        }
        .scry-field:focus-within {
          border-color: var(--gilt, #c9a34e);
          box-shadow: 0 0 0 3px rgba(201,163,78,0.14), 0 0 22px -8px rgba(201,163,78,0.6);
        }
        .scry-field.is-loading { border-color: rgba(201,163,78,0.6); animation: scry-pulse 1.1s ease-in-out infinite; }
        @keyframes scry-pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(201,163,78,0.0); }
          50%     { box-shadow: 0 0 20px -6px rgba(201,163,78,0.55); }
        }
        @media (prefers-reduced-motion: reduce) { .scry-field.is-loading { animation: none; } }

        .scry-glyph { color: var(--gilt, #c9a34e); font-size: 1rem; opacity: 0.85; }
        .scry-input {
          flex: 1; min-width: 0;
          background: transparent; border: none; outline: none;
          color: var(--parch, #e8e2d4);
          font-size: 0.9rem; letter-spacing: 0.01em;
        }
        .scry-input::placeholder { color: var(--parch-dim, #8a8175); font-style: italic; }

        .scry-kbd {
          font-size: 0.7rem; color: var(--parch-dim, #8a8175);
          border: 1px solid rgba(201,163,78,0.25); border-radius: 4px;
          padding: 0.05rem 0.35rem; opacity: 0.8;
        }
        .scry-go {
          border: 1px solid var(--gilt, #c9a34e);
          background: linear-gradient(160deg, rgba(201,163,78,0.22), rgba(201,163,78,0.05));
          color: var(--gilt, #c9a34e);
          border-radius: 999px; padding: 0.35rem 0.9rem;
          font: inherit; font-size: 0.8rem; letter-spacing: 0.04em;
          cursor: pointer; transition: background .2s ease, box-shadow .2s ease;
        }
        .scry-go:hover { background: linear-gradient(160deg, rgba(201,163,78,0.32), rgba(201,163,78,0.08)); box-shadow: 0 0 14px -4px rgba(201,163,78,0.5); }
        .scry-go:disabled { opacity: 0.55; cursor: wait; }

        .scry-msg { margin: 0.6rem 0 0; font-size: 0.75rem; }
        .scry-msg.is-err { color: #c96a5f; }

        .scry-results {
          margin-top: 0.8rem; padding: 0.9rem 1rem;
          background: var(--ground-2, #171410);
          border: 1px solid rgba(201,163,78,0.2);
          border-radius: 10px;
        }
        .scry-echo { margin: 0 0 0.7rem; font-size: 0.78rem; color: var(--parch-dim, #8a8175); }
        .scry-term { color: var(--gilt, #c9a34e); }
        .scry-empty { margin: 0; font-size: 0.8rem; font-style: italic; color: var(--parch-dim, #8a8175); }

        .scry-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
        .scry-item {
          display: flex; flex-direction: column; gap: 0.2rem;
          padding: 0.5rem 0.6rem;
          border-left: 2px solid rgba(201,163,78,0.4);
          background: rgba(0,0,0,0.2); border-radius: 0 6px 6px 0;
        }
        .scry-title { color: var(--gilt, #c9a34e); font-size: 0.85rem; }
        .scry-snip {
          color: var(--parch-dim, #8a8175); font-size: 0.75rem;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
      `}</style>
    </div>
  );
}
