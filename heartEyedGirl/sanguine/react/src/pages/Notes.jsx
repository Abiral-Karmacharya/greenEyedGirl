import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { client } from "../api";
import { Loading } from "../components";
import SearchBar from "./SearchWidget";

export default function Notes() {
  const [notes, setNotes] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    console.log("1. calling listNotes...");
    client
      .listNotes()
      .then((data) => {
        console.log("2. got data:", data);
        console.log("3. is array?", Array.isArray(data));
        setNotes(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.log("4. ERROR:", e.message);
        setError(e.message);
      });
  };
  useEffect(load, []);

  const remove = async (id) => {
    if (!confirm("Burn this note? This cannot be undone.")) return;
    try {
      await client.deleteNote(id);
      setNotes((ns) => ns.filter((n) => n.id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  if (error)
    return (
      <div style={{ padding: "2rem" }}>
        <div className="notice">{error}</div>
      </div>
    );
  if (!notes) return <Loading />;

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "2rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <h2 className="display" style={{ fontSize: "2.4rem" }}>
          Your Ledger
        </h2>
        <Link to="/new" className="btn btn-gilt">
          Inscribe New
        </Link>
      </div>
      <hr className="rule" />

      <div style={{ padding: "1rem" }}>
        <SearchBar />
      </div>

      {notes.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--parch-dim)",
          }}
        >
          <p style={{ fontStyle: "italic", marginBottom: "1rem" }}>
            The ledger is empty. Nothing has been written yet.
          </p>
          <Link to="/new" className="btn">
            Write the first note
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {notes.map((n) => (
            <div
              key={n.id}
              className="panel"
              style={{ padding: "1.2rem 1.4rem" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  gap: "1rem",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Link to={`/note/${n.id}`}>
                    <h3
                      className="mono"
                      style={{ fontSize: "1.05rem", color: "var(--gilt)" }}
                    >
                      {n.title || "untitled"}
                    </h3>
                  </Link>
                  <p
                    className="mono"
                    style={{
                      color: "var(--parch-dim)",
                      fontSize: "0.82rem",
                      marginTop: "0.4rem",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {(n.content || "").split("\n")[0] || "—"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                  <Link to={`/note/${n.id}`} className="btn btn-ghost">
                    Open
                  </Link>
                  <button
                    className="btn btn-ghost btn-danger"
                    onClick={() => remove(n.id)}
                  >
                    Burn
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
