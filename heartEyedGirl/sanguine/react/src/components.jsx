import { useAuth } from "./AuthContext";
import { Link, useNavigate } from "react-router-dom";
import WalletWidget from "./pages/WalletWidget";

// A small wax-seal-style mark used as the brand glyph
export function Seal({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="#4a141c"
        stroke="#c9a34e"
        strokeWidth="1.2"
      />
      <circle
        cx="20"
        cy="20"
        r="13"
        fill="none"
        stroke="#8a7134"
        strokeWidth="0.7"
      />
      {/* a quill / dagger cross motif */}
      <path
        d="M20 9 L20 31 M13 16 L27 24 M27 16 L13 24"
        stroke="#c9a34e"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.2" fill="#c9a34e" />
    </svg>
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1rem 2rem",
        borderBottom: "1px solid var(--maroon-lt)",
        background: "linear-gradient(180deg, var(--ground-2), transparent)",
      }}
    >
      <Link
        to="/"
        style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}
      >
        <Seal />
        <span className="display" style={{ fontSize: "1.9rem" }}>
          Sanguine
        </span>
      </Link>

      {user && (
        <nav style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link to="/" className="btn-ghost btn">
            Notes
          </Link>
          <Link to="/new" className="btn-ghost btn">
            New
          </Link>
          {user.role === "admin" && (
            <Link to="/admin" className="btn-ghost btn">
              Registry
            </Link>
          )}
          <WalletWidget />
          <Link
            to="/profile"
            className="mono"
            style={{
              color: "var(--parch-dim)",
              fontSize: "0.85rem",
              textDecoration: "none",
              cursor: "pointer",
            }}
          >
            {user.username}
          </Link>
          <button className="btn" onClick={handleLogout}>
            Leave
          </button>
        </nav>
      )}
    </header>
  );
}

export function Loading({ label = "Unsealing…" }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "4rem",
        color: "var(--parch-dim)",
      }}
    >
      <div className="display" style={{ fontSize: "2rem" }}>
        {label}
      </div>
    </div>
  );
}
