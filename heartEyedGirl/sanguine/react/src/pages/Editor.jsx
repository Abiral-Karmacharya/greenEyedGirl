import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { client } from "../api";
import { Loading } from "../components";

export default function Editor({ mode }) {
  // mode: "new" | "edit"  ("view" reuses edit but you can just save)
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(mode === "new");

  useEffect(() => {
    if (mode === "edit" && id) {
      client
        .getNote(id)
        .then((n) => {
          setTitle(n.title || "");
          setContent(n.content || "");
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoaded(true));
    }
  }, [mode, id]);

  const save = async () => {
    setError("");
    setBusy(true);
    try {
      if (mode === "new") {
        const n = await client.createNote(title, content);
        alert("Note created");
        navigate(`/note/${n.message.id}`);
      } else {
        await client.updateNote(id, title, content);
        navigate("/");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) return <Loading label="Fetching…" />;

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "2rem" }}>
      <h2 className="display" style={{ fontSize: "2.2rem" }}>
        {mode === "new" ? "New Inscription" : "Amend Note"}
      </h2>
      <hr className="rule" />
      {error && <div className="notice">{error}</div>}

      <div className="field">
        <label htmlFor="t">Title</label>
        <input
          id="t"
          className="mono"
          value={title}
          placeholder="untitled.txt"
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="c">Contents</label>
        <textarea
          id="c"
          className="note-body"
          value={content}
          placeholder="Write your paste here…"
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div style={{ display: "flex", gap: "0.8rem" }}>
        <button className="btn btn-gilt" onClick={save} disabled={busy}>
          {busy ? "Sealing…" : "Seal & Save"}
        </button>
        <button className="btn" onClick={() => navigate(-1)}>
          Discard
        </button>
      </div>
    </div>
  );
}
