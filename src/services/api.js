import { CONFIG } from "../config";
import axios from "axios";

const API = axios.create({
  baseURL: CONFIG.apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// REQUEST INTERCEPTOR
// Attach JWT if exists
// ============================================================
API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// RESPONSE INTERCEPTOR
// Auto logout on 401 / expired token
// ============================================================
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    // ⛔ NO auto-logout si estamos llamando logout
    if (status === 401 && !url.includes("/auth/logout")) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      delete API.defaults.headers.common["Authorization"];
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);


// ============================================================
// LOGIN (opcional, puedes seguir usando AuthContext.login)
// ============================================================
export const loginUser = async (email, password) => {
  const res = await API.post("/auth/login", { email, password });

  const token = res.data.access_token || res.data.token;
  if (token) {
    localStorage.setItem("access_token", token);
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  return res.data;
};

export default API;


