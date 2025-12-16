import React, { useState, useEffect, useRef } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  FileCode,
  Filter,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from "lucide-react";

export default function ValidateCode() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [limitExceeded, setLimitExceeded] = useState(false);
  const [limitData, setLimitData] = useState(null);

  const fileRef = useRef(null);

  const allowedExtensions = [".py", ".php", ".java", ".cs"];
  
  const severityColors = {
    info: "bg-gray-200 text-gray-700",
    low: "bg-blue-200 text-blue-700",
    medium: "bg-yellow-200 text-yellow-700",
    high: "bg-orange-300 text-orange-900",
    critical: "bg-red-600 text-white",
  };

  // ============================================================
  // LOAD DAILY LIMIT
  // ============================================================
  async function checkCodeLimit() {
    try {
      const res = await API.get("/validator/check-code-limit", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setLimitExceeded(res.data.limit_exceeded);
      setLimitData(res.data);

    } catch (err) {
      console.error("Error checking code limit:", err);
    }
  }

  useEffect(() => {
    checkCodeLimit();
  }, []);

  // ============================================================
  // VALIDATE FILE EXTENSION
  // ============================================================
  function validateExtension(file) {
    if (!file) return false;

    const name = file.name.toLowerCase();
    return allowedExtensions.some(ext => name.endsWith(ext));
  }

  // ============================================================
  // UPLOAD & ANALYZE
  // ============================================================
  const handleUpload = async () => {
    if (!file) return alert("Please select a file.");

    if (!validateExtension(file)) {
      return alert(
        "Invalid file type.\n\nAllowed extensions:\n- .py\n- .php\n- .java\n- .cs"
      );
    }

    if (limitExceeded) {
      return alert("Your daily code validation limit has been reached.");
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post("/validator/code-analyze", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setResult(res.data.analysis);

      // Re-check limit after analyzing
      await checkCodeLimit();

    } catch (err) {
      console.error(err);
      alert("Error analyzing code.");
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = null;
    }
  };

  const filteredFindings =
    !result?.findings || selectedCategory === "all"
      ? result?.findings || []
      : result.findings.filter((f) => f.category === selectedCategory);

  return (
    <div className="min-h-[85vh]">
      <h2 className="text-3xl font-bold text-blue-800 mb-2 flex items-center gap-2">
        <FileCode size={26} /> Code Quality & Security Validator
      </h2>

      <p className="text-gray-600 mb-3">
        Upload a file to analyze performance, security (OWASP), and code quality.
      </p>

      {/* Allowed extensions message */}
      <p className="text-sm text-blue-700 font-semibold mb-6">
        Allowed file types: <span className="text-blue-900">.py, .php, .java, .cs</span>
      </p>

      {/* ================= DAILY LIMIT ALERT ================= */}
      {limitExceeded && (
        <div className="bg-red-100 border border-red-400 text-red-700 p-3 rounded mb-6 font-semibold">
          <AlertTriangle className="inline mr-2" size={18} />
          You have reached your daily Code Validation limit (
          {limitData?.code_used}/{limitData?.code_limit}).
          <br />
          The validation button is disabled until tomorrow.
        </div>
      )}

      {/* Upload section */}
      <div className="bg-white p-6 rounded-xl shadow border mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center">

          <input
            type="file"
            ref={fileRef}
            accept=".py,.php,.java,.cs"
            onChange={(e) => setFile(e.target.files[0])}
            className="border p-2 rounded-lg w-full md:w-auto"
          />

          <button
            disabled={!file || loading || limitExceeded}
            onClick={handleUpload}
            className={`px-6 py-2 rounded-lg text-white ${
              limitExceeded
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-700 hover:bg-blue-800"
            }`}
          >
            {loading ? "Analyzing..." : "Analyze Code"}
          </button>
        </div>
      </div>

      {/* Result section */}
      {result && (
        <div className="bg-white p-6 rounded-xl shadow border">

          {/* ================= SCORE BAR ================= */}
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-700 mb-2">Score</h3>

            <div className="w-full bg-gray-200 rounded-lg h-6 overflow-hidden">
              <div
                className={`h-full ${
                  result.score > 80
                    ? "bg-green-500"
                    : result.score > 60
                    ? "bg-yellow-500"
                    : result.score > 40
                    ? "bg-orange-500"
                    : "bg-red-600"
                }`}
                style={{ width: `${result.score}%` }}
              ></div>
            </div>

            <p className="mt-2 text-gray-700 font-semibold">
              {result.score} / 100 — {result.summary}
            </p>
          </div>

          {/* ================= FILTERS ================= */}
          <div className="mb-4 flex items-center gap-3">
            <Filter size={20} className="text-blue-700" />
            <select
              className="border px-3 py-2 rounded-lg"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Show all</option>
              <option value="security">Security (OWASP)</option>
              <option value="performance">Performance</option>
              <option value="clean_code">Clean Code</option>
            </select>
          </div>

          {/* ================= FINDINGS LIST ================= */}
          <div className="space-y-4">
            {filteredFindings.length === 0 && (
              <p className="text-gray-500">No issues for the selected category.</p>
            )}

            {filteredFindings.map((f, idx) => (
              <FindingItem key={idx} finding={f} severityColors={severityColors} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


// =========================================================
// COMPONENT: Finding Item
// =========================================================
function FindingItem({ finding, severityColors }) {
  const [open, setOpen] = useState(false);

  const location = finding.location || {};
  const locationLabel =
    location.type === "function"
      ? `Function: ${location.name}`
      : location.type === "class"
      ? `Class: ${location.name}`
      : "Global scope";

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div>
            <span
              className={`px-3 py-1 text-xs rounded-full font-semibold ${severityColors[finding.severity]}`}
            >
              {finding.severity.toUpperCase()}
            </span>

            <span className="ml-3 font-semibold text-gray-800">
              {finding.description}
            </span>
          </div>

          {/* 📍 LOCATION SUMMARY */}
          <div className="text-xs text-gray-600 ml-1">
            📍 {locationLabel}
            {finding.line && <> · Line {finding.line}</>}
          </div>
        </div>

        <button onClick={() => setOpen(!open)} className="text-blue-700">
          {open ? <ChevronUp /> : <ChevronDown />}
        </button>
      </div>

      {/* Collapsible content */}
      {open && (
        <div className="mt-3 space-y-2 text-sm text-gray-700">

          {finding.owasp && (
            <div className="flex items-center gap-2 text-red-700 font-semibold">
              <AlertTriangle size={16} />
              <span>OWASP: {finding.owasp}</span>
            </div>
          )}

          <p>
            <b>Category:</b> {finding.category}
          </p>

          {finding.rule_id && (
            <p>
              <b>Rule ID:</b> {finding.rule_id}
            </p>
          )}

          {/* 🧠 LOCATION DETAILS */}
          {location?.type && (
            <p>
              <b>Location:</b>{" "}
              {location.type === "function" && "Function"}
              {location.type === "class" && "Class"}
              {location.type === "module" && "Global scope"}
              {location.name && ` → ${location.name}`}
            </p>
          )}

          {/* 🧩 CODE SNIPPET */}
          {location?.snippet && (
            <div className="bg-gray-900 text-gray-100 text-xs rounded p-2 font-mono overflow-x-auto">
              {location.snippet}
            </div>
          )}

          {finding.recommendation && (
            <div className="bg-white p-2 border rounded text-gray-800">
              <b>Recommendation:</b> {finding.recommendation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
