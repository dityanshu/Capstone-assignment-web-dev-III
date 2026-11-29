import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("token")) { setLoading(false); return; }
    api("/auth/me").then(data => setUser(data.user)).catch(() => localStorage.removeItem("token")).finally(() => setLoading(false));
  }, []);
  async function login(email, password) {
    const data = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    localStorage.setItem("token", data.token); setUser(data.user); return data.user;
  }
  async function register(payload) {
    const data = await api("/auth/register", { method: "POST", body: JSON.stringify(payload) });
    localStorage.setItem("token", data.token); setUser(data.user); return data.user;
  }
  function logout() { localStorage.removeItem("token"); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
