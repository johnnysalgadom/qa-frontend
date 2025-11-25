import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { token, logout } = useAuth();
  const location = useLocation();
  const [allowed, setAllowed] = useState(null);

  useEffect(() => {
    async function check() {
      try {
        const res = await API.post(
          "/auth/check-permission",
          { route: location.pathname },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setAllowed(res.data.allowed);
      } catch (err) {
        console.error("Permission error:", err);
        setAllowed(false);
      }
    }

    check();
  }, [location.pathname, token]);

  if (allowed === null) return <div>Loading...</div>;

  if (!allowed) return <Navigate to="/unauthorized" replace />;

  return children;
}
