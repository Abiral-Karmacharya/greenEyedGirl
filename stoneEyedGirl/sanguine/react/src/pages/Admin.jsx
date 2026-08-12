import { useEffect, useState } from "react";
import { client } from "../api";
import { Loading } from "../components";

export default function Admin() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client.adminUsers().then(setUsers).catch((e) => setError(e.message));
  }, []);

  if (error) return <div style={{ padding: "2rem" }}><div className="notice">{error}</div></div>;
  if (!users) return <Loading label="Opening the registry…" />;

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "2rem" }}>
      <h2 className="display" style={{ fontSize: "2.4rem" }}>The Registry</h2>
      <p style={{ color: "var(--parch-dim)", fontStyle: "italic" }}>All who bear a mark.</p>
      <hr className="rule" />

      <div className="panel" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", color: "var(--gilt)", fontSize: "0.8rem", letterSpacing: "0.1em" }}>
              <th style={{ padding: "0.9rem 1.2rem", textTransform: "uppercase" }}>ID</th>
              <th style={{ padding: "0.9rem 1.2rem", textTransform: "uppercase" }}>Name</th>
              <th style={{ padding: "0.9rem 1.2rem", textTransform: "uppercase" }}>Rank</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderTop: "1px solid var(--maroon-lt)" }}>
                <td className="mono" style={{ padding: "0.8rem 1.2rem", color: "var(--parch-dim)" }}>{u.id}</td>
                <td className="mono" style={{ padding: "0.8rem 1.2rem" }}>{u.username}</td>
                <td style={{ padding: "0.8rem 1.2rem" }}>
                  <span style={{
                    fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em",
                    padding: "0.2rem 0.6rem", borderRadius: "10px",
                    border: `1px solid ${u.role === "admin" ? "var(--gilt)" : "var(--maroon-lt)"}`,
                    color: u.role === "admin" ? "var(--gilt)" : "var(--parch-dim)",
                  }}>
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
