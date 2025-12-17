import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { motion } from "framer-motion";
import {
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function Dashboard() {
  const { token } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };

  const [performance, setPerformance] = useState(null);
  const [dialects, setDialects] = useState(null);
  const [usage, setUsage] = useState(null);
  const [news, setNews] = useState(null);
  const [freeStatus, setFreeStatus] = useState(null);

  // CODE ANALYTICS
  const [codePerf, setCodePerf] = useState(null);
  const [codeLangs, setCodeLangs] = useState(null);
  const [codeToday, setCodeToday] = useState(null);

  // NLP FINDING
  const [nlpFinding, setNlpFinding] = useState(null);
  const [nlpLoading, setNlpLoading] = useState(false);

  const COLORS = ["#2563eb", "#16a34a", "#f97316", "#7c3aed", "#dc2626"];

  // ============================================================
  // LOADERS
  // ============================================================
  async function loadPerformance() {
    const res = await API.get("/metrics/performance/month", { headers });
    setPerformance(res.data);
  }

  async function loadDialects() {
    const res = await API.get("/metrics/sql-by-dialect", { headers });
    setDialects(res.data);
  }

  async function loadUsage() {
    const res = await API.get("/metrics/usage-vs-plan", { headers });
    setUsage(res.data);
  }

  async function loadNews() {
    const res = await API.get("/news/recommended", { headers });
    setNews(res.data);
  }

  async function loadFreeStatus() {
    const res = await API.get("/users/status/free-plan", { headers });
    setFreeStatus(res.data);
  }

  async function loadCodeMetrics() {
    const res = await API.get("/metrics/code-validation", { headers });
    setCodePerf(res.data.monthly_scores);
    setCodeLangs(res.data.languages);
  }

  async function loadCodeToday() {
    const res = await API.get("/metrics/code-today", { headers });
    setCodeToday(res.data);
  }

  useEffect(() => {
    loadPerformance();
    loadDialects();
    loadUsage();
    loadNews();
    loadFreeStatus();
    loadCodeMetrics();
    loadCodeToday();
  }, []);

  // ============================================================
  // NLP EXPLAIN FINDING
  // ============================================================
  async function explainFinding() {
    try {
      setNlpLoading(true);
      const res = await API.post("/nlp/explain-last-finding", {}, { headers });
      setNlpFinding(res.data);
    } catch (err) {
      console.error("NLP explain error:", err);
    } finally {
      setNlpLoading(false);
    }
  }

  return (
    <div className="space-y-10">

      {/* HEADER */}
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold text-blue-800"
      >
        Dashboard Overview
      </motion.h2>

      {/* FREE TRIAL */}
      {freeStatus && freeStatus.free_days > 0 && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded">
          <p className="text-sm font-semibold">
            Free trial: {freeStatus.days_used} / {freeStatus.free_days} days
          </p>
        </div>
      )}

      {/* USAGE CARDS */}
      <div className="grid md:grid-cols-3 gap-6">
        {usage && (
          <div className="bg-white p-6 rounded-xl shadow border">
            <p className="text-sm text-gray-500">SQL Validations Today</p>
            <h3 className="text-3xl font-bold text-blue-700">
              {usage.sql_used}/{usage.sql_limit}
            </h3>
          </div>
        )}

        {codeToday && (
          <div className="bg-white p-6 rounded-xl shadow border">
            <p className="text-sm text-gray-500">Code Validations Today</p>
            <h3 className="text-3xl font-bold text-green-700">
              {codeToday.code_used}/{codeToday.code_limit}
            </h3>
          </div>
        )}

        {usage && codeToday && (
          <div className="bg-white p-6 rounded-xl shadow border">
            <p className="text-sm text-gray-500">Plan Usage</p>
            <h3 className="text-3xl font-bold text-purple-700">
              {usage.sql_used + codeToday.code_used}/
              {usage.sql_limit + codeToday.code_limit}
            </h3>
          </div>
        )}
      </div>

      {/* SQL CHARTS */}
      <div className="grid md:grid-cols-2 gap-10">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-bold text-blue-700 mb-4 flex gap-2">
            <TrendingUp /> SQL Performance
          </h3>

          {performance && (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line dataKey="avg_score" stroke="#2563eb" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-bold text-blue-700 mb-4 flex gap-2">
            <Sparkles /> SQL by Dialect
          </h3>

          {dialects && (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={dialects} dataKey="count" nameKey="dialect" outerRadius={100}>
                  {dialects.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* CODE ANALYTICS */}
      <div>
        <h2 className="text-2xl font-bold text-green-700 mb-4">
          Code Analysis Overview
        </h2>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-green-700 mb-4">
              Code Performance
            </h3>

            {codePerf && (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={codePerf}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line dataKey="avg_score" stroke="#16a34a" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-green-700 mb-4">
              Code by Language
            </h3>

            {codeLangs && (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={codeLangs} dataKey="count" nameKey="language" outerRadius={100}>
                    {codeLangs.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* NLP + NEWS */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* NLP EXPLAIN */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-bold text-blue-700 mb-3 flex gap-2">
            <Sparkles /> AI Explanation of Findings
          </h3>

          <button
            onClick={explainFinding}
            className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800"
          >
            {nlpLoading ? "Analyzing..." : "Explain latest finding"}
          </button>

          {nlpFinding && (
            <div className="mt-4 space-y-3 text-sm">
              <div className="bg-gray-50 p-3 border rounded">
                <b>Finding:</b> {nlpFinding.description}
              </div>
              <div className="bg-blue-50 p-3 border rounded">
                <b>Explanation:</b>
                <p className="mt-1 whitespace-pre-line">
                  {nlpFinding.explanation}
                </p>
              </div>
              {nlpFinding.recommendation && (
                <div className="bg-green-50 p-3 border rounded">
                  <b>Recommendation:</b> {nlpFinding.recommendation}
                </div>
              )}
            </div>
          )}
        </div>

        {/* NEWS */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-bold text-blue-700 mb-3 flex gap-2">
            <Sparkles /> Recommended for You
          </h3>

          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {news?.length > 0 ? (
              news.map((n, i) => (
                <a
                  key={i}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 bg-gray-50 border rounded hover:bg-blue-50"
                >
                  <p className="font-semibold text-blue-700 text-sm">
                    {n.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {n.source} · {n.published_at}
                  </p>
                </a>
              ))
            ) : (
              <p className="text-sm text-gray-500">
                No recommendations yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
