import React, { useState, useContext } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Por favor, selecciona un archivo .sql");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post("/validate-ai", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      setResult(res.data);
    } catch (error) {
      console.error("Error al validar:", error);
      if (error.response?.status === 401) {
        alert("Token inválido o expirado. Vuelve a iniciar sesión.");
        logout();
        navigate("/login");
      } else {
        alert("Error al subir el archivo. Revisa la consola.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-4 text-center text-blue-600">
          Validación de Scripts SQL
        </h1>

        <div className="flex justify-between mb-6">
          <p className="text-gray-700">
            👋 Bienvenido, <b>{user?.email || "Usuario"}</b>
          </p>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            Cerrar sesión
          </button>
        </div>

        <div className="mb-4">
          <input
            type="file"
            accept=".sql"
            onChange={handleFileChange}
            className="block w-full border border-gray-300 rounded p-2"
          />
        </div>

        <button
          onClick={handleUpload}
          disabled={loading}
          className={`w-full py-2 rounded text-white ${
            loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Analizando..." : "Subir y Validar"}
        </button>

        {result && (
          <div className="mt-6 p-4 border rounded bg-gray-50 text-sm">
            <h2 className="text-lg font-semibold mb-2 text-green-700">
              Resultado:
            </h2>
            <pre className="overflow-auto text-gray-800 whitespace-pre-wrap">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
