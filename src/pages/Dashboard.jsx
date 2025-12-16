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
  Send,
  Sparkles,
  TrendingUp,
  MessageSquare,
} from "lucide-react";

export default function Dashboard() {
  const { token } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };

  const [performance, setPerformance] = useState(null);
  const [dialects, setDialects] = useState(null);
  const [usage, setUsage] = useState(null);
  const [news, setNews] = useState(null);
  const [freeStatus, setFreeStatus] = useState(null);

  // NEW STATES FOR CODE ANALYTICS
  const [codePerf, setCodePerf] = useState(null);
  const [codeLangs, setCodeLangs] = useState(null);
  const [codeToday, setCodeToday] = useState(null);

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  const COLORS = ["#2563eb", "#16a34a", "#f97316", "#7c3aed", "#dc2626"];

  // ============================================================
  // LOAD SQL METRICS
  // ============================================================
  async function loadPerformance() {
    try {
      const res = await API.get("/metrics/performance/month", { headers });
      setPerformance(res.data);
    } catch (err) {
      console.error("Error loading performance:", err);
    }
  }

  async function loadDialects() {
    try {
      const res = await API.get("/metrics/sql-by-dialect", { headers });
      setDialects(res.data);
    } catch (err) {
      console.error("Error loading dialects:", err);
    }
  }

  async function loadUsage() {
    try {
      const res = await API.get("/metrics/usage-vs-plan", { headers });
      setUsage(res.data);
    } catch (err) {
      console.error("Error loading usage:", err);
    }
  }

  async function loadNews() {
    try {
      const res = await API.get("/news/recommended", { headers });
      setNews(res.data);
    } catch (err) {
      console.error("Error loading news:", err);
    }
  }

  async function loadFreeStatus() {
    try {
      const res = await API.get("/users/status/free-plan", { headers });
      setFreeStatus(res.data);
    } catch (err) {
      console.error("Error loading free-plan-status:", err);
    }
  }

  // ============================================================
  // LOAD CODE METRICS (NEW)
  // ============================================================
  async function loadCodeMetrics() {
    try {
      const res = await API.get("/metrics/code-validation", { headers });
      setCodePerf(res.data.monthly_scores);
      setCodeLangs(res.data.languages);
    } catch (err) {
      console.error("Error loading code metrics:", err);
    }
  }

  async function loadCodeToday() {
    try {
      const res = await API.get("/metrics/code-today", { headers });
      setCodeToday(res.data);
    } catch (err) {
      console.error("Error loading code-today:", err);
    }
  }

  // ============================================================
  // RUN EVERYTHING IN PARALLEL
  // ============================================================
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
  // AI CHAT
  // ============================================================
  async function sendChat() {
    if (!chatInput.trim()) return;

    const userMsg = { from: "user", text: chatInput };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");

    try {
      const res = await API.post("/ai/chat", { question: userMsg.text });
      const botMsg = { from: "bot", text: res.data.answer };
      setChatMessages((prev) => [...prev, botMsg]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { from: "bot", text: "⚠ Error: No response could be obtained." },
      ]);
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

      {/* FREE TRIAL NOTICE */}
      {freeStatus && freeStatus.free_days > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md"
        >
          <p className="text-sm font-semibold">
            Free trial: {freeStatus.days_used} / {freeStatus.free_days} days used
          </p>

          {freeStatus.free_expired && (
            <p className="text-sm text-red-600 font-bold">
              Your free trial has expired.
              <a href="/Upgrade">&nbsp;Activate your plan to continue full access.</a>
            </p>
          )}
        </motion.div>
      )}

      {/* ============================================================
            CARDS — SQL + CODE DAILY USAGE
      ============================================================ */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* SQL Validations Today */}
        {usage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-md border"
          >
            <p className="text-sm text-gray-500">SQL Validations Today</p>
            <h3 className="text-3xl font-bold text-blue-700">
              {usage.sql_used}/{usage.sql_limit}
            </h3>
            <p className="text-sm text-gray-500">
              {usage.percent_sql.toFixed(1)}% used
            </p>
          </motion.div>
        )}

        {/* CODE Validations Today */}
        {codeToday && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-md border"
          >
            <p className="text-sm text-gray-500">Code Validations Today</p>
            <h3 className="text-3xl font-bold text-green-700">
              {codeToday.code_used}/{codeToday.code_limit}
            </h3>
            <p className="text-sm text-gray-500">
              {codeToday.percent_used.toFixed(1)}% used
            </p>
          </motion.div>
        )}

        {/* PLAN STATUS SUM */}
        {usage && codeToday && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-md border"
          >
            <p className="text-sm text-gray-500">Plan Status</p>
            <h3 className="text-3xl font-bold text-purple-700">
              {usage.sql_used + codeToday.code_used}/
              {usage.sql_limit + codeToday.code_limit}
            </h3>
            <p className="text-sm text-gray-500">
              {(
                ((usage.sql_used + codeToday.code_used) /
                  (usage.sql_limit + codeToday.code_limit)) *
                100
              ).toFixed(1)}
              % used
            </p>
          </motion.div>
        )}
      </div>

      {/* ============================================================
            SQL CHARTS
      ============================================================ */}
      <div className="grid md:grid-cols-2 gap-10">
        {/* SQL PERFORMANCE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md"
        >
          <h3 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
            <TrendingUp /> Performance (Monthly Avg)
          </h3>

          {performance ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="avg_score" stroke="#2563eb" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">Loading performance...</p>
          )}
        </motion.div>

        {/* SQL VALIDATIONS BY DIALECT */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md"
        >
          <h3 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
            <Sparkles /> SQL Validations by Dialect
          </h3>

          {dialects ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={dialects}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="count"
                  nameKey="dialect"
                >
                  {dialects.map((entry, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">Loading dialects...</p>
          )}
        </motion.div>
      </div>

      {/* ============================================================
            CODE ANALYTICS (NEW SECTION)
      ============================================================ */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-green-700 mb-4">
          Code Analysis Overview
        </h2>

        <div className="grid md:grid-cols-2 gap-10">
          
          {/* CODE PERFORMANCE CHART */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-md"
          >
            <h3 className="font-bold text-green-700 mb-4">
              Code Performance (Monthly Avg)
            </h3>

            {codePerf ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={codePerf}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="avg_score"
                    stroke="#16a34a"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500">Loading code performance...</p>
            )}
          </motion.div>

          {/* CODE VALIDATIONS BY LANGUAGE */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-md"
          >
            <h3 className="font-bold text-green-700 mb-4">
              Code Validations by Language
            </h3>

            {codeLangs ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={codeLangs}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="count"
                    nameKey="language"
                  >
                    {codeLangs.map((entry, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500">Loading languages...</p>
            )}
          </motion.div>

        </div>
      </div>

      {/* ============================================================
            AI CHAT + NEWS
      ============================================================ */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* AI CHAT */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md flex flex-col"
        >
          <h3 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
            <MessageSquare /> IT AI Assistant
          </h3>

          <div className="flex-1 border rounded-lg p-3 overflow-y-auto h-64 bg-gray-50 space-y-3">
            {chatMessages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg max-w-[85%] ${
                  m.from === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-900"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <input
              className="flex-1 border rounded-lg p-2"
              placeholder="Ask something about SQL, QA, OWASP..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button
              onClick={sendChat}
              className="bg-blue-700 text-white px-4 rounded-lg hover:bg-blue-800 flex items-center gap-2"
            >
              <Send size={16} />
              Send
            </button>
          </div>
        </motion.div>

        {/* NEWS */}
        {/* ============================================================
              PERSONALIZED SECURITY & QA NEWS
        ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md flex flex-col"
        >
          <h3 className="font-bold text-blue-700 mb-3 flex items-center gap-2">
            <Sparkles /> Recommended for You
          </h3>

          {news ? (
            <>
              {/* ARTICLES */}
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {news?.length > 0 ? (
                  news.map((a, i) => (
                    <a
                      key={i}
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-3 bg-gray-50 rounded-lg border hover:bg-blue-50 transition"
                    >
                      <p className="text-sm font-semibold text-blue-700">
                        {a.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                       {a.source} - {a.published_at}
                      </p>
                    </a>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No recommendations yet. Run more validations to get insights.
                  </p>
                )}
              </div>

              <p className="text-xs text-gray-400 mt-4 italic">
                💡 Tips generated from your latest Code & SQL analysis to help you
                improve security, performance, and quality.
              </p>
            </>
          ) : (
            <p className="text-gray-500 text-sm">Loading recommendations...</p>
          )}
        </motion.div>

      </div>

    </div>
  );
}
