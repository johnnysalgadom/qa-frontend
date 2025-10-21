import React, { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";

function Validate() {
  const { token, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null); 
    e.target.value = null;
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

      const res = await API.post("/validator/validate-ai", formData, {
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
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col">
      <h2 className="text-2xl font-bold text-blue-800">Validar Script SQL</h2>
      <p className="text-gray-600">
        Sube un archivo SQL para verificar su cumplimiento con los estándares definidos.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <input
          ref={fileInputRef}
          type="file"
          accept=".sql,.txt"
          onChange={handleFileChange}
          className="block w-full border rounded-lg p-2 mb-4"
        />
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin w-5 h-5" /> Validando...
            </>
          ) : (
            "Subir y validar archivo"
          )}
        </button>

        {result && (
          <div className="mt-6 bg-gray-50 p-5 rounded-xl border">
            <h3 className="font-semibold text-lg text-gray-800 mb-3 flex items-center gap-2">
              {result.status === "OK" ? (
                <CheckCircle className="text-green-600" />
              ) : (
                <AlertCircle className="text-yellow-600" />
              )}
              Resultado de la validación
            </h3>

            {/* Información general */}
            <table className="w-full text-sm mb-4 border border-gray-200 rounded-lg overflow-hidden">
              <tbody>
                <tr className="bg-gray-100">
                  <td className="font-semibold px-3 py-2 w-1/3">Archivo</td>
                  <td className="px-3 py-2">{result.file}</td>
                </tr>
                <tr>
                  <td className="font-semibold px-3 py-2">Estado</td>
                  <td className="px-3 py-2">
                    {result.status === "OK" ? (
                      <span className="text-green-600 font-medium">Correcto</span>
                    ) : (
                      <span className="text-red-600 font-medium">Con errores</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Issues */}
            {result.issues && result.issues.length > 0 && (
              <div className="mb-4">
                <p className="font-semibold text-gray-700 mb-2">Observaciones:</p>
                <ul className="list-disc list-inside text-sm text-gray-700 bg-white p-3 rounded-md border">
                  {result.issues.map((issue, idx) => (
                    <li key={idx} className="text-red-700">{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sección AI Analysis */}
            {result.ai_analysis && (
              <div className="bg-white border p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="text-blue-600" /> Análisis Inteligente (IA)
                </h4>

                <table className="w-full text-sm mb-3 border border-gray-200 rounded-lg overflow-hidden">
                  <tbody>
                    <tr className="bg-gray-100">
                      <td className="font-semibold px-3 py-2 w-1/3">Tipo</td>
                      <td className="px-3 py-2">{result.ai_analysis.type}</td>
                    </tr>
                    <tr>
                      <td className="font-semibold px-3 py-2">Complejidad</td>
                      <td className="px-3 py-2">{result.ai_analysis.complexity}</td>
                    </tr>
                    <tr className="bg-gray-100">
                      <td className="font-semibold px-3 py-2">Similitud semántica</td>
                      <td className="px-3 py-2">{result.ai_analysis.semantic_similarity}</td>
                    </tr>
                    <tr>
                      <td className="font-semibold px-3 py-2">Puntaje de calidad</td>
                      <td className="px-3 py-2 font-medium text-blue-700">
                        {result.ai_analysis.quality_score} / 100
                      </td>
                    </tr>
                  </tbody>
                </table>

                {result.ai_analysis.observations && result.ai_analysis.observations.length > 0 && (
                  <div className="mb-2">
                    <p className="font-semibold text-gray-700 mb-1">Detalles del análisis:</p>
                    <ul className="list-disc list-inside text-sm text-gray-700">
                      {result.ai_analysis.observations.map((obs, idx) => (
                        <li key={idx}>{obs}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.ai_analysis.summary && (
                  <p className="text-sm mt-2 text-gray-800 italic">
                    Resumen: {result.ai_analysis.summary}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Validate;
