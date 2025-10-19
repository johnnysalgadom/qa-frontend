import { CONFIG } from "../config";
import axios from "axios";

const API = axios.create({
  baseURL: CONFIG.apiUrl,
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

export default API;

