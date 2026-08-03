import { useEffect, useState } from "react";
import { listUsers } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Admin() {
  const { user, tape } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
  }

  useEffect(() => {
    let live = true;
    const token = getCookie("token");
    const data = listUsers(token);
    try {
      if (data) {
        if (live) setUsers(data?.users ?? data ?? []);
      }
    } catch (err) {
      if (live) setError(err.message);
    }
    // .then((data) => {
    //   if (live) setUsers(data?.users ?? data ?? []);
    // })
    // .catch((err) => {
    //   if (live) setError(err.message);
    // });

    return () => {
      live = false;
    };
  }, []);

  const operators = Array.isArray(users) ? users.length : "—";
  const lastRun = tape[0] ? new Date(tape[0].at).toLocaleString() : "never";

  return (
    <>
      <p className="eyebrow">Restricted</p>
      <h1 className="title">Admin</h1>
      <p className="lede">
        Usage counters for this terminal, and the accounts the API knows about.
      </p>

      <div className="stats">
        <div className="stat">
          <div className="n">{tape.length}</div>
          <div className="k">Calculations run</div>
        </div>
        <div className="stat">
          <div className="n">{operators}</div>
          <div className="k">Registered operators</div>
        </div>
        <div className="stat">
          <div className="n">{user?.username}</div>
          <div className="k">Current session</div>
        </div>
      </div>

      <p className="eyebrow">Accounts</p>

      {error && <div className="note bad">{error}</div>}

      {!error && users === null && (
        <p className="lede">Reading from the API…</p>
      )}

      {Array.isArray(users) && users.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id ?? i}>
                <td>{u.id ?? "—"}</td>
                <td>{u.username ?? String(u)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {Array.isArray(users) && users.length === 0 && (
        <p className="lede">The API returned no accounts.</p>
      )}

      <p className="lede" style={{ marginTop: 26 }}>
        Last calculation: {lastRun}
      </p>
    </>
  );
}
