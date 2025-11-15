import React, { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, AlertCircle, Loader2, Database } from "lucide-react";

function Validate() {
  const { token, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dialect, setDialect] = useState("auto");

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please, select a scripting file");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post(`/validator/sql-analyze?dialect=${dialect}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      setResult(res.data);
    } catch (error) {
      console.error("Error:", error);

      if (error.response?.status === 401) {
        alert("Invalid or expired token. Please log in again..");
        logout();
        navigate("/login");
      } else {
        alert("Error uploading file. Please check the console.");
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
      <h2 className="text-2xl font-bold text-blue-800">Validate SQL Script</h2>
      <p className="text-gray-600 mb-4">
        Upload an SQL file to validate standards and analyze performance.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-md">
        {/* Selector de dialecto */}
        <div className="mb-4">
          <label className="font-medium text-gray-700">Dialect:</label>
          <select
            className="border rounded p-2 ml-3"
            value={dialect}
            onChange={(e) => setDialect(e.target.value)}
          >
            <option value="auto">Auto Detect</option>
            <option value="tsql">T-SQL (SQL Server)</option>
            <option value="mysql">MySQL</option>
            <option value="postgres">PostgreSQL</option>
            <option value="oracle">Oracle</option>
          </select>
        </div>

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
              <Loader2 className="animate-spin w-5 h-5" /> Validating...
            </>
          ) : (
            "Upload and validate file"
          )}
        </button>

        {/* RESULTADOS */}
        {result && (
          <div className="mt-6 bg-gray-50 p-5 rounded-xl border">
            <h3 className="font-semibold text-lg text-gray-800 mb-3 flex items-center gap-2">
              <CheckCircle className="text-blue-700" />
              Validation and Performance Results
            </h3>

            {/* Información general */}
            <table className="w-full text-sm mb-4 border border-gray-200 rounded-lg overflow-hidden">
              <tbody>
                <tr className="bg-gray-100">
                  <td className="font-semibold px-3 py-2 w-1/3">File</td>
                  <td className="px-3 py-2">{result.file_name}</td>
                </tr>

                <tr>
                  <td className="font-semibold px-3 py-2">User</td>
                  <td className="px-3 py-2">{result.user}</td>
                </tr>

                <tr className="bg-gray-100">
                  <td className="font-semibold px-3 py-2">Total findings</td>
                  <td className="px-3 py-2">{result.total_findings}</td>
                </tr>

                <tr>
                  <td className="font-semibold px-3 py-2">Detected Dialect</td>
                  <td className="px-3 py-2 flex items-center gap-2">
                    <Database className="text-blue-600" />
                    <span className="uppercase font-semibold">
                      {result.performance_analyzer?.mode || "??"}
                    </span>
                  </td>
                </tr>

                <tr className="bg-gray-100">
                  <td className="font-semibold px-3 py-2">
                    Performance Score
                  </td>
                  <td className="px-3 py-2 font-medium text-blue-700">
                    {result.performance_analyzer?.average_score ?? "-"} / 100
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Hallazgos */}
            {result.findings?.length > 0 && (
              <div className="mb-5">
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <AlertCircle className="text-red-600" /> Standards Findings:
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 bg-white p-3 rounded-md border">
                  {result.findings.map((f, idx) => (
                    <li key={idx} className="text-red-700">
                      {f.description || f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Performance Analysis */}
            {result.performance_analyzer && (
              <div className="bg-white border p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="text-blue-600" /> Performance Analysis (
                  <span className="uppercase">{result.performance_analyzer.mode}</span>)
                </h4>

                <p className="text-sm mb-3">
                  Average score: {" "}
                  <span className="font-semibold text-blue-700">
                    {result.performance_analyzer.average_score} / 100
                  </span>
                </p>

                {result.performance_analyzer.recommendations?.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-gray-700 mb-2">
                      Global recommendations:
                    </p>
                    <ul className="list-disc list-inside text-sm text-gray-700 bg-gray-50 p-3 rounded-md border">
                      {result.performance_analyzer.recommendations.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Details by sentence */}
                {result.performance_analyzer.details?.length > 0 && (
                  <div>
                    <h5 className="font-semibold text-gray-700 mb-2">
                      Details by sentence:
                    </h5>

                    {result.performance_analyzer.details.map((d, idx) => (
                      <div key={idx} className="mb-3 border rounded-lg p-3 bg-gray-50">
                        <p className="text-sm mb-1">
                          <span className="font-semibold">Type:</span> {d.type}
                        </p>
                        <p className="text-sm mb-1">
                          <span className="font-semibold">Score:</span>{" "}
                          <span className="text-blue-700 font-medium">{d.score}</span>
                        </p>

                        {d.recommendations?.length > 0 && (
                          <ul className="list-disc list-inside text-sm text-gray-700 mt-1">
                            {d.recommendations.map((r, ridx) => (
                              <li key={ridx}>{r}</li>
                            ))}
                          </ul>
                        )}

                        {/* SQL statement */}
                        <details className="mt-2">
                          <summary className="text-xs text-blue-600 cursor-pointer">
                            View SQL statement
                          </summary>
                          <pre className="bg-white border text-xs p-2 rounded-md overflow-x-auto mt-1">
                            {d.statement}
                          </pre>
                        </details>

                        {/* EXPLAIN (si existe) */}
                        {d.explain && (
                          <details className="mt-2">
                            <summary className="text-xs text-green-600 cursor-pointer">
                              See EXPLAIN PLAN
                            </summary>
                            <pre className="bg-white border text-xs p-2 rounded-md overflow-x-auto mt-1">
                              {JSON.stringify(d.explain, null, 2)}
                            </pre>
                          </details>
                        )}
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
