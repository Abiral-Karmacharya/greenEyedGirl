import { createContext, useContext, useEffect, useState } from "react";
import { client } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check existing session

  // On load, ask the API "who am I?" — the httpOnly cookie decides.
  useEffect(() => {
    client
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const data = await client.login(username, password);
    setUser(data.user);
    return data.user;
  };

  const register = async (username, password) => {
    await client.register(username, password);
    // auto-login after register for a smoother flow
    return login(username, password);
  };

  const logout = async () => {
    await client.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
