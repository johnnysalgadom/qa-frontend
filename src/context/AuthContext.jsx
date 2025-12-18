import React, { createContext, useState, useEffect, useContext } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    null
  );

  // ============================================================
  // SET / UNSET AUTH HEADER (CRITICAL)
  // ============================================================
  useEffect(() => {
    if (token) {
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      localStorage.setItem("access_token", token);
    } else {
      delete API.defaults.headers.common["Authorization"];
      localStorage.removeItem("access_token");
      localStorage.removeItem("token");
    }
  }, [token]);

  // ============================================================
  // Persist user
  // ============================================================
  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // ============================================================
  // LOGIN
  // ============================================================
  const login = async (email, password) => {
    const res = await API.post("/auth/login", { email, password });

    const access_token = res.data.access_token || res.data.token;
    if (!access_token) throw new Error("No se recibió token");

    setToken(access_token);
    setUser(res.data.user || { email });

    return res.data;
  };

  // ============================================================
  // REFRESH USER
  // ============================================================
  const refreshUser = async () => {
    if (!token) return;

    try {
      const res = await API.get("/users/user-profile/profile");
      setUser(res.data);
    } catch (err) {
      console.error("Error refreshing user:", err);
    }
  };

  // ============================================================
  // LOGOUT (REAL LOGOUT)
  // ============================================================
  const logout = () => {
    // 1. Limpia storage
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // 2. Limpia Axios
    delete API.defaults.headers.common["Authorization"];

    // 3. Limpia estado React
    setUser(null);
    setToken(null);
  };

  // ============================================================
  // PROVIDER
  // ============================================================
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
