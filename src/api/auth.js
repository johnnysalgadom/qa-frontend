// src/api/auth.js
const API_URL = "http://127.0.0.1:8000"; // tu backend FastAPI local

export const loginWithCredentials = async (email, password) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) throw new Error("Error al iniciar sesión");
  return await response.json();
};

export const registerUser = async (email, password, clientHash) => {
  const response = await fetch(`${API_URL}/register-user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, clientHash }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Error al registrar usuario");
  }

  return response.json();
};


// 👉 Redirección a Google OAuth (abre nueva pestaña o popup)
export const loginWithGoogle = () => {
  window.location.href = `${API_URL}/auth/google/login`;
};

// ✅ Verificar sesión (para el callback de Google)
export const verifyGoogleCallback = async (code) => {
  const response = await fetch(`${API_URL}/auth/google/callback?code=${code}`);
  if (!response.ok) throw new Error("Error al verificar Google Login");
  return await response.json();
};
