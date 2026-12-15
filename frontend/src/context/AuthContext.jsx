import { createContext, useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, getToken, setToken } from "../utils/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return getToken() ? JSON.parse(localStorage.getItem("studyvault_user") || "null") : null;
    } catch {
      return null;
    }
  });
  const navigate = useNavigate();

  async function login(email, password) {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    localStorage.setItem("studyvault_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function register(profile) {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(profile),
    });
    setToken(data.token);
    localStorage.setItem("studyvault_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function updateProfile(profile) {
    const data = await apiRequest("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
    localStorage.setItem("studyvault_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  function logout() {
    setToken(null);
    localStorage.removeItem("studyvault_user");
    setUser(null);
    navigate("/login");
  }

  const value = useMemo(() => ({ user, login, register, updateProfile, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
