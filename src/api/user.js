
import axios from "axios";
import { CONFIG } from "../config";

const token = localStorage.getItem("access_token") || localStorage.getItem("token");

const API = axios.create({
  baseURL: CONFIG.apiUrl,
  headers: {
    "Content-Type": "application/json",
     Authorization: `Bearer ${token}`
  },
});

export const updateUser = async (userHash, clientHash, role) => {
  const response = await API.post("/user/profile", {userHash, clientHash, role });

  return response.data;
};

export default API;