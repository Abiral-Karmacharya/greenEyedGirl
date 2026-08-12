import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { Header, Loading } from "./components";
import Auth from "./pages/Auth";
import Notes from "./pages/Notes";
import Editor from "./pages/Editor";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";

// Gate: redirect to /login if there's no session
function Protected({ children, adminOnly }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

// If already logged in, keep users off the auth page
function AuthGate() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user) return <Navigate to="/" replace />;
  return <Auth />;
}

function Shell({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthGate />} />
          <Route
            path="/"
            element={
              <Protected>
                <Shell>
                  <Notes />
                </Shell>
              </Protected>
            }
          />
          <Route
            path="/new"
            element={
              <Protected>
                <Shell>
                  <Editor mode="new" />
                </Shell>
              </Protected>
            }
          />
          <Route
            path="/note/:id"
            element={
              <Protected>
                <Shell>
                  <Editor mode="edit" />
                </Shell>
              </Protected>
            }
          />
          <Route
            path="/admin"
            element={
              <Protected adminOnly>
                <Shell>
                  <Admin />
                </Shell>
              </Protected>
            }
          />

          <Route
            path="/profile"
            element={
              <Protected>
                <Shell>
                  <Profile />
                </Shell>
              </Protected>
            }
          ></Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
