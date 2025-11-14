import { useState, useEffect } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export function useMenu() {
  const { token, logout } = useAuth();
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    async function loadMenus() {
      try {
        const res = await API.post("/users/my-menu", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMenus(res.data.menus || []);
      } catch (e) {
        if (e.response?.status === 401) logout();
      }
    }
    if (token) loadMenus();
  }, [token]);

  return menus;
}
