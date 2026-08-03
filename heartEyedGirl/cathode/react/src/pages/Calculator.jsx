import { useState } from "react";
import { calculate } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";

// The keypad only composes an expression string. Nothing is evaluated here —
// the expression is sent to the API and the server returns the result.
const KEYS = [
  { label: "C", kind: "fn", act: "clear" },
  { label: "(", kind: "op" },
  { label: ")", kind: "op" },
  { label: "÷", kind: "op", insert: "/" },
  { label: "7" }, { label: "8" }, { label: "9" },
  { label: "×", kind: "op", insert: "*" },
  { label: "4" }, { label: "5" }, { label: "6" },
  { label: "−", kind: "op", insert: "-" },
  { label: "1" }, { label: "2" }, { label: "3" },
  { label: "+", kind: "op", insert: "+" },
  { label: "0", wide: true }, { label: "." },
  { label: "=", kind: "eq", act: "submit" },
];

function clock(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function Calculator() {
  const [expr, setExpr] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { tape, addEntry, clearTape } = useAuth();
  const latest = tape[0];

  async function send() {
    if (!expr.trim() || busy) return;
    setError("");
    setBusy(true);

    try {
      const data = await calculate(expr);
      const result = data?.result ?? data?.value ?? data?.answer;

      if (result === undefined) {
        throw new Error("The API replied without a `result` field. Check the calculate route.");
      }

      addEntry({ expression: expr, result: String(result) });
      setExpr("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function press(key) {
    setError("");
    if (key.act === "clear") return setExpr("");
    if (key.act === "submit") return send();
    setExpr((prev) => prev + (key.insert ?? key.label));
  }

  return (
    <>
      <p className="eyebrow">Calculating terminal</p>
      <h1 className="title">Calculator</h1>
      <p className="lede">
        Expressions are evaluated by the server. Results print to the tape on the right.
      </p>

      {error && <div className="note bad">{error}</div>}

      <div className="calc">
        <div>
          <div className="readout">
            <div className={`expr${expr ? "" : " empty"}`}>{expr || "0"}</div>
            {latest && (
              <div className="result">
                last: {latest.expression} = {latest.result}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <div className="field" style={{ marginBottom: 12 }}>
              <label htmlFor="expr">Expression</label>
              <input
                id="expr"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                placeholder="12+5*2"
                autoFocus
              />
            </div>
          </form>

          <div className="keys">
            {KEYS.map((k) => (
              <button
                key={k.label}
                type="button"
                className={`key${k.kind ? ` ${k.kind}` : ""}${k.wide ? " wide" : ""}`}
                onClick={() => press(k)}
                disabled={busy && k.act === "submit"}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <aside>
          <div className="tape-roll">
            <div className="tape-head">
              <span>Tape</span>
              <span>{tape.length} entries</span>
            </div>

            {tape.length === 0 ? (
              <p className="tape-empty">
                Nothing printed yet.
                <br />
                Run a calculation to start the roll.
              </p>
            ) : (
              tape.map((t) => (
                <div className="tape-entry" key={t.at}>
                  <div className="tape-expr">{t.expression}</div>
                  <div className="tape-result">{t.result}</div>
                  <div className="tape-time">{clock(t.at)}</div>
                </div>
              ))
            )}
          </div>

          {tape.length > 0 && (
            <div className="tape-foot">
              <button className="btn btn-quiet" onClick={clearTape}>
                Tear off tape
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
