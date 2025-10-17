import React, { useState, useContext } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Validate () {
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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">Validar Script SQL</h2>
      <p className="text-gray-600">
        Sube un archivo SQL para verificar su cumplimiento con los estándares definidos.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <input
          type="file"
          accept=".sql,.txt"
          onChange={handleFileChange}
          className="block w-full border rounded-lg p-2 mb-4"
        />

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-50"
        >
          {loading ? "Validando..." : "Subir y validar archivo"}
        </button>

        {result && (
          <div className="mt-6 bg-gray-50 p-4 rounded-lg border">
            <h3 className="font-semibold mb-2 text-gray-700">Resultado:</h3>
            <pre className="text-sm text-gray-600 whitespace-pre-wrap">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default Validate;
