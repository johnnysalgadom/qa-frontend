// src/pages/Login.jsx
import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import jwt_decode from "jwt-decode";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";
import { Link } from "react-router-dom";


export default function Login() {
  const { login, setToken, setUser } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const location = useLocation();


  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (token) {
      try {
        // Guardar token y usuario decodificado
        setToken(token);
        const decoded = jwt_decode(token);
        ///
        const userFromTokenQueryString = {
          "email": decoded.sub,
          "client_id": decoded.client_id,
          "role": decoded.role,
          "exp": decoded.exp
        }
        setUser(userFromTokenQueryString);

        // Redirigir al dashboard
        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("Error procesando token:", err);
      }
    }
  }, [location, navigate, setToken, setUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await login(email, password);
      const token = data.access_token || data.token;
      setToken(token);
      setUser(data.user || { email });
      navigate("/dashboard");
    } catch (err) {
      console.error("Error autenticación:", err);
      setError(err.response?.data?.detail || err.message || "Error de autenticación");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = "http://127.0.0.1:8000/auth/google/login";
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center">{isRegister ? "Crear cuenta" : "Iniciar sesión"}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <button disabled={busy} type="submit" className="w-full bg-blue-600 text-white py-2 rounded">
            {busy ? "Procesando..." : isRegister ? "Registrar" : "Ingresar"}
          </button>
        </form>

        <div className="text-center mt-4 text-sm text-gray-500">
          {isRegister ? (
            <p>¿Ya tienes cuenta? <button onClick={() => setIsRegister(false)} className="text-blue-600">Inicia sesión</button></p>
          ) : (
            <p className="text-center text-sm text-gray-500 mt-4">
              ¿No tienes cuenta?{" "}
              <Link to="/register" className="text-blue-600 hover:underline">
                Regístrate
              </Link>
            </p>
          )}
        </div>

        <div className="flex flex-col items-center justify-center text-gray-100">
          <button
            onClick={handleGoogle}
            className="bg-white border flex items-center justify-center gap-2 text-gray-700 px-4 py-2 rounded shadow hover:bg-gray-50"
          >
            <img
              src="https://developers.google.com/identity/images/g-logo.png"
              alt="Google logo"
              className="w-5 h-5"
            />
            Iniciar sesión con Google
          </button>
        </div>

      </div>
    </div>
  );
}
