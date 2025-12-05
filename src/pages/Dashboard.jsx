import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

import { motion } from "framer-motion";
import {
  Send,
  Sparkles,
  TrendingUp,
  MessageSquare
} from "lucide-react";

export default function Dashboard() {
  const { token } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };

  const [performance, setPerformance] = useState(null);
  const [dialects, setDialects] = useState(null);
  const [usage, setUsage] = useState(null);
  const [news, setNews] = useState(null);
  const [freeStatus, setFreeStatus] = useState(null);

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  const COLORS = ["#2563eb", "#16a34a", "#f97316", "#7c3aed", "#dc2626"];

  // ============================================================
  // LOADERS ASÍNCRONOS E INDEPENDIENTES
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
      const res = await API.get("/news", { headers });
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
  // DISPARAR TODO EN PARALELO
  // ============================================================
  useEffect(() => {
    loadPerformance();
    loadDialects();
    loadUsage();
    loadNews();
    loadFreeStatus();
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
    } catch (err) {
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

      {/* *******************************************************
                  FREE PLAN STATUS (si corresponde)
      ******************************************************** */}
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
              <a href="/Upgrade">
                &nbsp;Active your plan to continue full access.
              </a>
            </p>
          )}
        </motion.div>
      )}

      {/* ============================================================
            CARDS — USAGE VS PLAN
      ============================================================ */}
      {usage ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[ 
            {
              label: "SQL Validations Today",
              used: usage.sql_used,
              limit: usage.sql_limit,
              percent: usage.percent_sql,
              color: "text-blue-700",
            },
            {
              label: "Code Validations Today",
              used: usage.code_used,
              limit: usage.code_limit,
              percent: usage.percent_code,
              color: "text-green-700",
            },
            {
              label: "Plan Status",
              used: usage.sql_used + usage.code_used,
              limit: usage.sql_limit + usage.code_limit,
              percent:
                ((usage.sql_used + usage.code_used) /
                  (usage.sql_limit + usage.code_limit)) * 100,
              color: "text-purple-700",
            },
          ].map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-md border hover:shadow-lg transition"
            >
              <p className="text-sm text-gray-500">{c.label}</p>
              <h3 className={`text-3xl font-bold ${c.color}`}>
                {c.used}/{c.limit}
              </h3>
              <p className="text-sm text-gray-500">
                {c.percent.toFixed(1)}% used
              </p>
            </motion.div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">Loading usage...</p>
      )}

      {/* ============================================================
            CHARTS — PERFORMANCE & DIALECTS
      ============================================================ */}
      <div className="grid md:grid-cols-2 gap-10">

        {/* LINE CHART */}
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
                <Line
                  type="monotone"
                  dataKey="avg_score"
                  stroke="#2563eb"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">Loading performance...</p>
          )}
        </motion.div>

        {/* PIE CHART */}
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
            AI CHAT + NEWS / ADS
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

          {/* CHAT WINDOW */}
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

          {/* INPUT */}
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

        {/* NEWS + ADS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-md flex flex-col"
        >
          <h3 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
            <Sparkles /> IT News
          </h3>

          <div className="space-y-4 flex-1 overflow-y-auto pr-1">

            {news ? (
              news.map((n, i) => (
                <div
                  key={i}
                  className="p-3 bg-gray-50 rounded-lg shadow-sm border"
                >
                  <p className="text-sm font-semibold text-blue-700">
                    <a
                      href={n.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {n.title}
                    </a>
                  </p>
                  <p className="text-xs mt-1 text-gray-600">{n.summary}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">Loading news...</p>
            )}

          </div>

        </motion.div>
      </div>

    </div>
  );
}
