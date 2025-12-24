import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  AlertCircle,
  Loader2,
  Database,
  HelpCircle,
} from "lucide-react";
import SqlPerformanceHeatmap from "../components/SqlPerformanceHeatmap";

function Validate() {
  const { token, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dialect, setDialect] = useState("t-sql");
  const [showDialectTip, setShowDialectTip] = useState(false);

  const [limitExceeded, setLimitExceeded] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");

  // NLP per finding
  const [nlpLoadingId, setNlpLoadingId] = useState(null);
  const [nlpResultById, setNlpResultById] = useState({});
  const [nlpErrorById, setNlpErrorById] = useState({});
  const [nlpVisibleById, setNlpVisibleById] = useState({});

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // ==========================================================
  // Load limit state on page load
  // ==========================================================
  useEffect(() => {
    async function checkLimit() {
      try {
        const res = await API.get("/validator/check-sql-limit", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setLimitExceeded(res.data.limit_exceeded);
        setLimitMessage(res.data.message || "");
      } catch (err) {
        console.error("Error checking limit:", err);
      }
    }

    checkLimit();
  }, [token]);

  // ==========================================================
  // HANDLE FILE CHANGE
  // ==========================================================
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
    setNlpResultById({});
    setNlpErrorById({});
    setNlpVisibleById({});
  };

  // ==========================================================
  // HANDLE VALIDATION (CHECK LIMIT FIRST)
  // ==========================================================
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // 1️⃣ CHECK LIMIT AGAIN BEFORE VALIDATION
      const limitRes = await API.get("/validator/check-sql-limit", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (limitRes.data.limit_exceeded) {
        setLimitExceeded(true);
        setLimitMessage(limitRes.data.message);
        setLoading(false);
        return;
      }

      // 2️⃣ CONTINUE WITH SQL VALIDATION
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post(
        `/validator/sql-analyze?dialect=${dialect}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(res.data);
    } catch (error) {
      console.error("Error:", error);

      if (error.response?.status === 401) {
        alert("Invalid or expired token. Please log in again.");
        logout();
        navigate("/login");
      } else {
        alert("Error validating file.");
      }
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ==========================================================
  // NLP EXPLANATION (toggle + cache)
  // ==========================================================
  const handleExplainFinding = async (findingId) => {
    // If already loaded => toggle visibility only (no backend call)
    if (nlpResultById[findingId]) {
      setNlpVisibleById((prev) => ({
        ...prev,
        [findingId]: !prev[findingId],
      }));
      return;
    }

    setNlpLoadingId(findingId);
    setNlpVisibleById((prev) => ({ ...prev, [findingId]: true }));

    try {
      const res = await API.post("/nlp/explain-finding", {
        finding_id: findingId,
      });

      setNlpResultById((prev) => ({
        ...prev,
        [findingId]: res.data.explanation,
      }));
    } catch (err) {
      console.error(err);
      setNlpErrorById((prev) => ({
        ...prev,
        [findingId]: "Unable to generate AI explanation.",
      }));
    } finally {
      setNlpLoadingId(null);
    }
  };

  // ==========================================================
  // ICON COLOR: blue (not loaded), green (loaded+visible), gray (loaded+hidden)
  // ==========================================================
  const getNlpIconClass = (findingId) => {
    if (nlpLoadingId === findingId) return "text-blue-400";
    if (!nlpResultById[findingId]) return "text-blue-600 hover:text-blue-800";
    if (nlpVisibleById[findingId]) return "text-green-600 hover:text-green-800";
    return "text-gray-400 hover:text-gray-600";
  };

  // ==========================================================
  // RENDER
  // ==========================================================
  return (
    <div className="min-h-[80vh] flex flex-col">
      <h2 className="text-2xl font-bold text-blue-800">Validate SQL Script</h2>
      <p className="text-gray-600 mb-4">
        Upload an SQL file to validate standards and analyze performance.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-md">
        {/* ===================== TOP BAR ===================== */}
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          {/* DIALECT SELECTOR */}
          <div className="relative">
            <label className="font-medium text-gray-700 mr-2">Dialect:</label>

            <select
              className="border rounded p-2"
              value={dialect}
              onChange={(e) => setDialect(e.target.value)}
            >
              <option value="t-sql">T-SQL (SQL Server)</option>
              <option value="mysql">MySQL</option>
              <option value="postgres">PostgreSQL</option>
              <option value="oracle">Oracle</option>
              <option value="auto">Auto Detect</option>
            </select>

            <button
              type="button"
              onClick={() => setShowDialectTip(!showDialectTip)}
              className="ml-2 text-blue-600 hover:text-blue-800"
            >
              <HelpCircle size={20} />
            </button>

            {showDialectTip && (
              <div className="absolute z-20 mt-2 p-3 w-64 text-sm bg-white border rounded shadow-lg">
                <p className="font-semibold mb-1">What is Dialect?</p>
                <p>SQL Dialect defines the SQL variant used in your script.</p>
                <p className="mt-2 text-yellow-600">
                  ⚠ <strong>Auto Detect is not 100% reliable.</strong>
                </p>
              </div>
            )}
          </div>

          {/* FILE INPUT */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".sql,.txt"
            onChange={handleFileChange}
            className="border rounded-lg p-2"
          />

          {/* VALIDATE BUTTON */}
          {limitExceeded ? (
            <div className="text-red-600 font-semibold text-sm">
              ❌ {limitMessage}
            </div>
          ) : (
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
                "Validate File"
              )}
            </button>
          )}
        </div>

        {/* ===================== RESULTS ===================== */}
        {result && (
          <div className="mt-6 bg-gray-50 p-5 rounded-xl border">
            <h3 className="font-semibold text-lg text-gray-800 mb-3 flex items-center gap-2">
              <CheckCircle className="text-blue-700" />
              Validation & Performance Results
            </h3>

            {/* General Info */}
            <table className="w-full text-sm mb-6 border border-gray-200 rounded-lg overflow-hidden">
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
                  <td className="font-semibold px-3 py-2">Total Findings</td>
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
                  <td className="font-semibold px-3 py-2">Performance Score</td>
                  <td className="px-3 py-2 font-medium text-blue-700">
                    {result.performance_analyzer?.average_score ?? "-"} / 100
                  </td>
                </tr>
              </tbody>
            </table>

            {/* VISUAL PERFORMANCE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
              <SqlPerformanceHeatmap
                onlyGauge
                analyzer={result.performance_analyzer}
              />
              <SqlPerformanceHeatmap
                onlyHeatmap
                analyzer={result.performance_analyzer}
              />
            </div>

          {/* ===================== PASSED RULES ===================== */}
          {result.validated_rules && result.validated_rules.length > 0 && (
            <div className="mb-10">
              <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <CheckCircle className="text-green-600" />
                Passed Validation Rules
              </h4>

              <div className="bg-white border rounded-lg p-3 max-h-[300px] overflow-y-auto">
                <ul className="space-y-2 text-sm">
                  {result.validated_rules.map((r, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 border rounded-md p-2 bg-green-50"
                    >
                      <CheckCircle className="text-green-600 mt-0.5" size={18} />

                      <div className="flex-1">
                        <p className="text-green-800 font-semibold">
                          {r.name}
                        </p>

                        <p className="text-xs text-gray-600">
                          Rule: <span className="font-mono">{r.rule_code}</span>
                          {r.language && (
                            <>
                              {" "}· Language:{" "}
                              <span className="uppercase font-semibold">
                                {r.language}
                              </span>
                            </>
                          )}
                        </p>

                        {r.description && (
                          <p className="text-xs text-gray-700 mt-1">
                            {r.description}
                          </p>
                        )}
                      </div>

                      <span className="text-xs font-semibold uppercase px-2 py-1 rounded bg-green-200 text-green-800">
                        {r.severity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}


            {/* FINDINGS */}
            {result.findings?.length > 0 && (
              <div className="mb-10">
                <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <AlertCircle className="text-red-600" /> Standards Findings
                </h4>

                <ul className="space-y-3 text-sm bg-white p-3 rounded-md border max-h-[350px] overflow-y-auto">
                  {result.findings.map((f) => (
                    <li key={f.id} className="border rounded-lg p-3 bg-gray-50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-red-700">{f.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Rule: <span className="font-mono">{f.rule_id}</span>{" "}
                            · Severity:{" "}
                            <span className="font-semibold uppercase">
                              {f.severity}
                            </span>
                          </p>
                        </div>

                        <span
                          title="Explain this finding using AI (why it happens and how to fix it)"
                          className="cursor-pointer mt-1"
                          onClick={() => handleExplainFinding(f.id)}
                        >
                          <HelpCircle size={18} className={getNlpIconClass(f.id)} />
                        </span>
                      </div>

                      {nlpLoadingId === f.id && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Generating AI explanation...
                        </div>
                      )}

                      {nlpResultById[f.id] && nlpVisibleById[f.id] && (
                        <div className="mt-3 bg-purple-50 border border-purple-200 p-3 rounded-md text-xs text-gray-700 whitespace-pre-line">
                          <strong className="block mb-1 text-purple-700">
                            AI Explanation
                          </strong>
                          {nlpResultById[f.id]}
                        </div>
                      )}

                      {nlpErrorById[f.id] && (
                        <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">
                          {nlpErrorById[f.id]}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* PERFORMANCE ANALYSIS (SIN CAMBIOS) */}
            {result.performance_analyzer && (
              <div className="bg-white border p-4 rounded-lg mb-10">
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="text-blue-600" /> Performance Analysis
                </h4>

                <p className="text-sm mb-3">
                  Average score:{" "}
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

                {result.performance_analyzer.details?.length > 0 && (
                  <div>
                    <h5 className="font-semibold text-gray-700 mb-2">
                      Details by sentence:
                    </h5>

                    {result.performance_analyzer.details.map((d, idx) => (
                      <div
                        key={idx}
                        className="mb-3 border rounded-lg p-3 bg-gray-50"
                      >
                        <p className="text-sm mb-1">
                          <span className="font-semibold">Type:</span> {d.type}
                        </p>
                        <p className="text-sm mb-1">
                          <span className="font-semibold">Score:</span>{" "}
                          <span className="text-blue-700 font-medium">
                            {d.score}
                          </span>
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
                            View SQL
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
