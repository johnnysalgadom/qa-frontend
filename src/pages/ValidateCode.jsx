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
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function ValidateCode() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [validatedRules, setValidatedRules] = useState([]); // 🔧 CHANGE
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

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
  // UPLOAD & ANALYZE
  // ============================================================
  const handleUpload = async () => {
    if (!file) return alert("Please select a file.");
    if (limitExceeded) return alert("Daily limit reached.");

    setLoading(true);
    setResult(null);
    setData(null);
    setValidatedRules([]); // 🔧 CHANGE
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

      setData(res.data);
      setResult(res.data.analysis);
      setValidatedRules(res.data.validated_rules || []); // 🔧 CHANGE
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
  // NLP
  // ============================================================
  const handleExplainFinding = async (findingId) => {
    if (nlpResultById[findingId]) {
      setNlpVisibleById((p) => ({ ...p, [findingId]: !p[findingId] }));
      return;
    }

    setNlpLoadingId(findingId);
    setNlpVisibleById((p) => ({ ...p, [findingId]: true }));

    try {
      const res = await API.post("/nlp/explain-finding", {
        finding_id: findingId,
      });

      setNlpResultById((p) => ({
        ...p,
        [findingId]: res.data.explanation,
      }));
    } catch {
      setNlpErrorById((p) => ({
        ...p,
        [findingId]: "Unable to generate AI explanation.",
      }));
    } finally {
      setNlpLoadingId(null);
    }
  };

  const filteredFindings =
    !result?.findings || selectedCategory === "all"
      ? result?.findings || []
      : result.findings.filter((f) => f.category === selectedCategory);

  const failedRules = validatedRules.filter((r) => r.status === "failed");
  const passedRules = validatedRules.filter((r) => r.status === "passed");

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="min-h-[85vh]">
      <h2 className="text-3xl font-bold text-blue-800 mb-4 flex items-center gap-2">
        <FileCode size={26} /> Code Quality & Security Validator
      </h2>

      {/* UPLOAD */}
      <div className="bg-white p-6 rounded-xl shadow border mb-8">
        <div className="flex gap-4 items-center">
          <input
            type="file"
            ref={fileRef}
            accept=".py,.php,.java,.cs"
            onChange={(e) => setFile(e.target.files[0])}
            className="border p-2 rounded-lg"
          />
          <button
            disabled={!file || loading || limitExceeded}
            onClick={handleUpload}
            className="px-6 py-2 rounded-lg text-white bg-blue-700 hover:bg-blue-800"
          >
            {loading ? "Analyzing..." : "Analyze Code"}
          </button>
        </div>
      </div>

      {/* RESULTS */}
      {result && (
        <div className="bg-white p-6 rounded-xl shadow border">

          {/* FILE INFO */}
          <div className="mb-4 bg-blue-50 border border-blue-200 p-3 rounded-lg text-sm">
            <span className="font-semibold text-blue-800">
              Analyzed file:
            </span>{" "}
            <span className="font-mono text-blue-900">
              {data.file_name}
            </span>
          </div>

          {/* SCORE */}
          <h3 className="font-bold mb-2">Score: {result.score} / 100</h3>
          <p className="text-sm text-gray-600 mb-4">{result.summary}</p>

          {/* ✅ PASSED RULES */}
          {passedRules.length > 0 && (
            <div className="mb-6 bg-green-50 border border-green-300 p-4 rounded">
              <h3 className="font-bold text-green-700 flex items-center gap-2">
                <CheckCircle size={18} /> Passed Rules
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {passedRules.map((r, i) => (
                  <li key={i} className="flex gap-2 text-green-800">
                    <span className="font-mono text-xs">{r.rule_code}</span>
                    {r.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ❌ FAILED RULES */}
          {failedRules.length > 0 && (
            <div className="mb-6 bg-red-50 border border-red-300 p-4 rounded">
              <h3 className="font-bold text-red-700 flex items-center gap-2">
                <XCircle size={18} /> Failed Rules
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {failedRules.map((r, i) => (
                  <li key={i} className="flex gap-2 text-red-800">
                    <span className="font-mono text-xs">{r.rule_code}</span>
                    {r.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* FINDINGS */}
          <div className="space-y-4">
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
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex justify-between">
        <div>
          <span
            className={`px-3 py-1 text-xs rounded-full ${severityColors[finding.severity]}`}
          >
            {finding.severity.toUpperCase()}
          </span>
          <span className="ml-3 font-semibold">{finding.description}</span>
        </div>

        <div className="flex gap-3">
          <HelpCircle
            size={18}
            className="cursor-pointer text-blue-600"
            onClick={() => onExplain(finding.id)}
          />
          <button onClick={() => setOpen(!open)}>
            {open ? <ChevronUp /> : <ChevronDown />}
          </button>
        </div>
      </div>

    {open && (
      <div className="mt-3 space-y-3 text-sm text-gray-700">

        {/* OWASP */}
        {finding.owasp && (
          <div className="flex items-center gap-2 text-red-700 font-semibold">
            <AlertTriangle size={16} />
            <span>OWASP: {finding.owasp}</span>
          </div>
        )}

        {/* LOCATION */}
        {finding.location && (
          <div className="bg-gray-100 border rounded p-2 text-xs">
            <p>
              <b>Location:</b>{" "}
              {finding.location.type}{" "}
              {finding.location.name && `→ ${finding.location.name}`}
            </p>

            {finding.line && (
              <p>
                <b>Line:</b> {finding.line}
              </p>
            )}
          </div>
        )}

        {/* CODE SNIPPET */}
        {finding.location?.snippet && (
          <pre className="bg-gray-900 text-gray-100 text-xs rounded p-3 font-mono overflow-x-auto">
    {finding.location.snippet}
          </pre>
        )}

        {/* RECOMMENDATION */}
        {finding.recommendation && (
          <div className="bg-white p-2 border rounded">
            <b>Recommendation:</b> {finding.recommendation}
          </div>
        )}

        {/* NLP LOADING */}
        {nlpLoading && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating AI explanation...
          </div>
        )}

        {/* NLP RESULT */}
        {nlpResult && nlpVisible && (
          <div className="bg-purple-50 border border-purple-200 p-3 rounded-md text-xs whitespace-pre-line">
            <strong className="block mb-1 text-purple-700">
              AI Explanation
            </strong>
            {nlpResult}
          </div>
        )}

        {/* NLP ERROR */}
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
