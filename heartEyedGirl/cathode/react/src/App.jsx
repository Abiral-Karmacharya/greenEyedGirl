import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Calculator from "./pages/Calculator.jsx";
import Admin from "./pages/Admin.jsx";

function Nav() {
  const { user, isAdmin } = useAuth();
  const cls = ({ isActive }) => (isActive ? "on" : undefined);

  return (
    <nav className="nav">
      {user ? (
        <>
          <NavLink to="/calculator" className={cls}>Calculator</NavLink>
          {isAdmin && <NavLink to="/admin" className={cls}>Admin</NavLink>}
        </>
      ) : (
        <>
          <NavLink to="/login" className={cls}>Sign in</NavLink>
          <NavLink to="/register" className={cls}>Create account</NavLink>
        </>
      )}
    </nav>
  );
}

/** Sends anyone without a session back to the sign-in page. */
function Protected({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default function App() {
  const { user, signOut } = useAuth();

  return (
    <div className="shell">
      <div className="monitor">
        <div className="screen">
          <header className="bar">
            <span className="wordmark">Cathode</span>
            <span className="subwordmark">Desktop Calculating Terminal</span>
            <div className="bar-right">
              {user && (
                <>
                  <span className="who">
                    Signed in as <b>{user.username}</b>
                  </span>
                  <button className="btn btn-quiet" style={{ width: "auto", padding: "7px 13px" }} onClick={signOut}>
                    Sign out
                  </button>
                </>
              )}
            </div>
          </header>

          <Nav />

          <main className="page">
            <Routes>
              <Route path="/login" element={user ? <Navigate to="/calculator" replace /> : <Login />} />
              <Route path="/register" element={user ? <Navigate to="/calculator" replace /> : <Register />} />
              <Route path="/calculator" element={<Protected><Calculator /></Protected>} />
              <Route path="/admin" element={<Protected><Admin /></Protected>} />
              <Route path="*" element={<Navigate to={user ? "/calculator" : "/login"} replace />} />
            </Routes>
          </main>

          <footer className="foot">
            <span>heartEyedGirl · local use only</span>
            <span>Model CT-5000</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
