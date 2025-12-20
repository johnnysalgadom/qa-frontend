import React, { useState, useEffect, useRef } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  FileCode,
  Filter,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  HelpCircle,
  Loader2,
} from "lucide-react";

export default function ValidateCode() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [validatedRules, setValidatedRules] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [limitExceeded, setLimitExceeded] = useState(false);
  const [limitData, setLimitData] = useState(null);

  // NLP states
  const [nlpLoadingId, setNlpLoadingId] = useState(null);
  const [nlpResultById, setNlpResultById] = useState({});
  const [nlpErrorById, setNlpErrorById] = useState({});
  const [nlpVisibleById, setNlpVisibleById] = useState({});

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
  // DAILY LIMIT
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
  // FILE EXTENSION VALIDATION
  // ============================================================
  function validateExtension(file) {
    if (!file) return false;
    const name = file.name.toLowerCase();
    return allowedExtensions.some((ext) => name.endsWith(ext));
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
    setValidatedRules([]);
    setNlpResultById({});
    setNlpVisibleById({});
    setNlpErrorById({});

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
      setValidatedRules(res.data.validated_rules || []);
      await checkCodeLimit();
    } catch (err) {
      console.error(err);
      alert("Error analyzing code.");
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = null;
    }
  };

  // ============================================================
  // NLP EXPLANATION (toggle + cache)
  // ============================================================
  const handleExplainFinding = async (findingId) => {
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

  const getNlpIconClass = (findingId) => {
    if (nlpLoadingId === findingId) return "text-blue-400";
    if (!nlpResultById[findingId]) return "text-blue-600 hover:text-blue-800";
    if (nlpVisibleById[findingId]) return "text-green-600 hover:text-green-800";
    return "text-gray-400 hover:text-gray-600";
  };

  const filteredFindings =
    !result?.findings || selectedCategory === "all"
      ? result?.findings || []
      : result.findings.filter((f) => f.category === selectedCategory);

  const hasFailedRules = validatedRules.some((r) => r.status === "failed");

  return (
    <div className="min-h-[85vh]">
      <h2 className="text-3xl font-bold text-blue-800 mb-2 flex items-center gap-2">
        <FileCode size={26} /> Code Quality & Security Validator
      </h2>

      <p className="text-gray-600 mb-6">
        Upload a file to analyze performance, security (OWASP), and code quality.
      </p>

      {limitExceeded && (
        <div className="bg-red-100 border border-red-400 text-red-700 p-3 rounded mb-6 font-semibold">
          <AlertTriangle className="inline mr-2" size={18} />
          You have reached your daily Code Validation limit (
          {limitData?.code_used}/{limitData?.code_limit})
        </div>
      )}

      {/* UPLOAD */}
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

      {/* RESULTS */}
      {result && (
        <div className="bg-white p-6 rounded-xl shadow border">

          {/* SCORE */}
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
              />
            </div>
            <p className="mt-2 text-gray-700 font-semibold">
              {result.score} / 100 — {result.summary}
            </p>
          </div>

          {/* VALIDATION LOG */}
          {!hasFailedRules && (
            <div className="mb-6 bg-green-50 border border-green-300 p-4 rounded-lg">
              <h3 className="text-green-700 font-bold">
                ✅ All validations passed
              </h3>
              <p className="text-sm text-green-800">
                Your code passed all quality, security and performance rules.
              </p>
            </div>
          )}

          {hasFailedRules && (
            <div className="mb-6 bg-gray-50 border rounded-lg p-4">
              <h3 className="text-sm font-bold text-gray-700 mb-2">
                Validation Log
              </h3>

              <ul className="space-y-2 text-sm">
                {validatedRules
                  .filter((r) => r.status === "failed")
                  .map((r, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-red-700">
                      ❌
                      <span className="font-mono text-xs">{r.rule_id}</span>
                      <span className="text-gray-800">{r.name}</span>
                      {r.category && (
                        <span className="text-xs text-gray-500">
                          ({r.category})
                        </span>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {/* FILTER */}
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

          {/* FINDINGS */}
          <div className="space-y-4">
            {filteredFindings.length === 0 && (
              <p className="text-gray-500">
                No issues for the selected category.
              </p>
            )}

            {filteredFindings.map((f) => (
              <FindingItem
                key={f.id}
                finding={f}
                severityColors={severityColors}
                onExplain={handleExplainFinding}
                nlpResult={nlpResultById[f.id]}
                nlpVisible={nlpVisibleById[f.id]}
                nlpLoading={nlpLoadingId === f.id}
                nlpError={nlpErrorById[f.id]}
                iconClass={getNlpIconClass(f.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================
// FINDING ITEM
// =========================================================
function FindingItem({
  finding,
  severityColors,
  onExplain,
  nlpResult,
  nlpVisible,
  nlpLoading,
  nlpError,
  iconClass,
}) {
  const [open, setOpen] = useState(true);

  const location = finding.location || {};
  const locationLabel =
    location.type === "function"
      ? `Function: ${location.name}`
      : location.type === "class"
      ? `Class: ${location.name}`
      : "Global scope";

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between">
        <div>
          <span
            className={`px-3 py-1 text-xs rounded-full font-semibold ${severityColors[finding.severity]}`}
          >
            {finding.severity.toUpperCase()}
          </span>

          <span className="ml-3 font-semibold text-gray-800">
            {finding.description}
          </span>

          <div className="text-xs text-gray-600 mt-1">
            📍 {locationLabel}
            {finding.line && <> · Line {finding.line}</>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            title="Explain this finding using AI (why it happens and how to fix it)"
            className="cursor-pointer"
            onClick={() => onExplain(finding.id)}
          >
            <HelpCircle size={18} className={iconClass} />
          </span>

          <button onClick={() => setOpen(!open)} className="text-blue-700">
            {open ? <ChevronUp /> : <ChevronDown />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-3 text-sm text-gray-700">
          {finding.owasp && (
            <div className="flex items-center gap-2 text-red-700 font-semibold">
              <AlertTriangle size={16} />
              <span>OWASP: {finding.owasp}</span>
            </div>
          )}

          {finding.recommendation && (
            <div className="bg-white p-2 border rounded">
              <b>Recommendation:</b> {finding.recommendation}
            </div>
          )}

          {nlpLoading && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating AI explanation...
            </div>
          )}

          {nlpResult && nlpVisible && (
            <div className="bg-purple-50 border border-purple-200 p-3 rounded-md text-xs whitespace-pre-line">
              <strong className="block mb-1 text-purple-700">
                AI Explanation
              </strong>
              {nlpResult}
            </div>
          )}

          {nlpError && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">
              {nlpError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
