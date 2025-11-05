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

      const res = await API.post("/validator/sql-analyze", formData, {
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
            <CheckCircle className="text-blue-700" />
            Resultado de la Validación y Performance
          </h3>

          {/* Información general */}
          <table className="w-full text-sm mb-4 border border-gray-200 rounded-lg overflow-hidden">
            <tbody>
              <tr className="bg-gray-100">
                <td className="font-semibold px-3 py-2 w-1/3">Archivo</td>
                <td className="px-3 py-2">{result.file_name}</td>
              </tr>
              <tr>
                <td className="font-semibold px-3 py-2">Usuario</td>
                <td className="px-3 py-2">{result.user}</td>
              </tr>
              <tr className="bg-gray-100">
                <td className="font-semibold px-3 py-2">Total de hallazgos</td>
                <td className="px-3 py-2">{result.total_findings}</td>
              </tr>
              <tr>
                <td className="font-semibold px-3 py-2">Puntaje de Performance</td>
                <td className="px-3 py-2 font-medium text-blue-700">
                  {result.performance_analyzer?.average_score ?? "-"} / 100
                </td>
              </tr>
            </tbody>
          </table>

          {/* Hallazgos / Findings */}
          {result.findings && result.findings.length > 0 && (
            <div className="mb-5">
              <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <AlertCircle className="text-red-600" /> Hallazgos de estándares:
              </h4>
              <ul className="list-disc list-inside text-sm text-gray-700 bg-white p-3 rounded-md border">
                {result.findings.map((f, idx) => (
                  <li key={idx} className="text-red-700">{f.description || f}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Sección de performance */}
          {result.performance_analyzer && (
            <div className="bg-white border p-4 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <AlertCircle className="text-blue-600" /> Análisis de Performance (T-SQL)
              </h4>

              {/* Score y recomendaciones globales */}
              <p className="text-sm mb-3">
                Puntaje promedio:{" "}
                <span className="font-semibold text-blue-700">
                  {result.performance_analyzer.average_score} / 100
                </span>
              </p>

              {result.performance_analyzer.recommendations?.length > 0 && (
                <div className="mb-4">
                  <p className="font-semibold text-gray-700 mb-2">
                    Recomendaciones globales:
                  </p>
                  <ul className="list-disc list-inside text-sm text-gray-700 bg-gray-50 p-3 rounded-md border">
                    {result.performance_analyzer.recommendations.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Detalles por sentencia */}
              {result.performance_analyzer.details?.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-semibold text-gray-700 mb-2">Detalle por sentencia:</h5>
                  {result.performance_analyzer.details.map((d, idx) => (
                    <div key={idx} className="mb-3 border rounded-lg p-3 bg-gray-50">
                      <p className="text-sm mb-1">
                        <span className="font-semibold">Tipo:</span> {d.type}
                      </p>
                      <p className="text-sm mb-1">
                        <span className="font-semibold">Puntaje:</span>{" "}
                        <span className="text-blue-700 font-medium">{d.score}</span>
                      </p>

                      {d.recommendations?.length > 0 && (
                        <ul className="list-disc list-inside text-sm text-gray-700 mt-1">
                          {d.recommendations.map((r, ridx) => (
                            <li key={ridx}>{r}</li>
                          ))}
                        </ul>
                      )}

                      <details className="mt-2">
                        <summary className="text-xs text-blue-600 cursor-pointer">
                          Ver sentencia SQL
                        </summary>
                        <pre className="bg-white border text-xs p-2 rounded-md overflow-x-auto mt-1">
                          {d.statement}
                        </pre>
                      </details>
                    </div>
                  ))}
                </div>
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
