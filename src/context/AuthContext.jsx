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
  // Persist token
  // ============================================================
  useEffect(() => {
    if (token) localStorage.setItem("access_token", token);
    else {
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

    const backendUser = res.data.user || { email };
    setUser(backendUser);

    return res.data;
  };

  // ============================================================
  // REFRESH USER — IMPORTANT FOR UPGRADE/DOWNGRADE
  // ============================================================
  const refreshUser = async () => {
    if (!token) return;

    try {
      const res = await API.get("/users/user-profile/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
    } catch (err) {
      console.error("Error refreshing user:", err);
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
    setToken(null);
  };

  // ============================================================
  // PROVIDER VALUE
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
        refreshUser,   // <-- Required by Profile.jsx, Upgrade.jsx, etc.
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
