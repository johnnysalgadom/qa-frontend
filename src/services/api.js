// src/services/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Login
export const loginUser = async (email, password) => {
  const res = await API.post("/auth/login", { email, password });
  if (res.data.access_token) {
    localStorage.setItem("access_token", res.data.access_token);
  }
  return res.data;
};

// ✅ Validación con IA: ahora enviamos un archivo (multipart/form-data)
export const validateAI = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await API.post("/validate-ai", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export default API;

