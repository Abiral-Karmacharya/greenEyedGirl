import { createContext, useContext, useEffect, useMemo, useState } from "react";

// =============================================================================
//  Session state.
//
//  The API currently returns a plain user object with no token, so that object
//  is what we hold on to. It is persisted to localStorage so a refresh does not
//  log you out.
//
//  Note for testing: admin access is decided on the client, from the username
//  in this object. That is a deliberate property of this application, not an
//  oversight — it is one of the things worth looking at.
// =============================================================================

const STORAGE_USER = "cathode.user";
const STORAGE_TAPE = "cathode.tape";

const AuthContext = createContext(null);

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read(STORAGE_USER, null));
  const [tape, setTape] = useState(() => read(STORAGE_TAPE, []));

  useEffect(() => {
    if (user) window.localStorage.setItem(STORAGE_USER, JSON.stringify(user));
    else window.localStorage.removeItem(STORAGE_USER);
  }, [user]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_TAPE, JSON.stringify(tape));
  }, [tape]);

  const value = useMemo(
    () => ({
      user,
      tape,
      signIn: (u) => setUser(u),
      signOut: () => setUser(null),
      isAdmin: user?.username === "admin",

      // The calculation itself happens on the server; the tape is the local
      // record of what came back.
      addEntry: (entry) =>
        setTape((prev) => [{ ...entry, at: Date.now() }, ...prev].slice(0, 200)),
      clearTape: () => setTape([]),
    }),
    [user, tape]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
