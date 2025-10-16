// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from "react";
import API from "../services/api"; 

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("access_token") || localStorage.getItem("token") || null);

  useEffect(() => {
    if (token) localStorage.setItem("access_token", token);
    else {
      localStorage.removeItem("access_token");
      localStorage.removeItem("token");
    }
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  const login = async (email, password) => {
    const res = await API.post("/auth/login", { email, password });
    const access_token = res.data.access_token || res.data.token;
    if (!access_token) throw new Error("No se recibió token");
    setToken(access_token);
    // guardar user mínimo (backend puede devolver user object)
    const backendUser = res.data.user || { email };
    setUser(backendUser);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, setToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
