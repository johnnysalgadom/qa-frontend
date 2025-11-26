import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { BarChart3, Database, Cpu, MessageCircle } from "lucide-react";

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    sql_used: 0,
    sql_limit: 0,
    performance_avg: 0,
    total_validations: 0,
    days_left: 0,
    plan_name: "",
  });

  // TODO: endpoints futuros
  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await API.get("/metrics/dashboard");
        setMetrics(res.data);
      } catch (err) {
        console.error("Dashboard metrics error", err);
      }
    }
    loadDashboard();
  }, []);

  return (
    <div className="space-y-8">

      {/* -----------------------------------------------------------
          HEADER
      ----------------------------------------------------------- */}
      <h2 className="text-3xl font-bold text-blue-800">
        Dashboard
      </h2>

      {/* -----------------------------------------------------------
          TOP CARDS (KPI)
      ----------------------------------------------------------- */}
      <div className="grid md:grid-cols-4 gap-6">

        {/* SQL Usage */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">SQL Validations Today</h3>
          <p className="text-3xl font-bold text-blue-700">
            {metrics.sql_used} / {metrics.sql_limit}
          </p>
        </div>

        {/* Performance Score */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">Avg. Performance (30 days)</h3>
          <p className="text-3xl font-bold text-green-700">
            {metrics.performance_avg}%
          </p>
        </div>

        {/* Total Validations */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">Monthly Validations</h3>
          <p className="text-3xl font-bold text-blue-700">
            {metrics.total_validations}
          </p>
        </div>

        {/* Plan */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">Plan</h3>
          <p className="text-xl font-semibold">
            {metrics.plan_name}
          </p>
          <p className="text-xs text-gray-600">
            {metrics.days_left} days left in trial
          </p>
        </div>

      </div>

      {/* -----------------------------------------------------------
          CHARTS SECTION
      ----------------------------------------------------------- */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Performance Chart */}
        <div className="bg-white p-6 rounded-xl shadow h-80">
          <h3 className="font-semibold text-blue-700 flex items-center gap-2">
            <BarChart3 /> Performance last 30 days
          </h3>
          <div className="h-full flex items-center justify-center text-gray-400">
            {/* Aquí va el gráfico real */}
            <span>Chart coming soon</span>
          </div>
        </div>

        {/* SQL by Dialect */}
        <div className="bg-white p-6 rounded-xl shadow h-80">
          <h3 className="font-semibold text-blue-700 flex items-center gap-2">
            <Database /> SQL Validations by Dialect
          </h3>
          <div className="h-full flex items-center justify-center text-gray-400">
            {/* Aquí va el gráfico real */}
            <span>Chart coming soon</span>
          </div>
        </div>

        {/* Usage vs Plan */}
        <div className="bg-white p-6 rounded-xl shadow h-80">
          <h3 className="font-semibold text-blue-700 flex items-center gap-2">
            <Cpu /> Usage vs Plan Limits
          </h3>
          <div className="h-full flex items-center justify-center text-gray-400">
            {/* Aquí va el gráfico real */}
            <span>Chart coming soon</span>
          </div>
        </div>

        {/* AI Chat */}
        <div className="bg-white p-6 rounded-xl shadow h-80">
          <h3 className="font-semibold text-blue-700 flex items-center gap-2">
            <MessageCircle /> Metis AI Assistant
          </h3>

          <textarea
            placeholder="Ask something about SQL, QA or secure code..."
            className="w-full border rounded p-3 h-24 mt-2"
          />

          <button className="mt-2 bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800">
            Send
          </button>
        </div>

      </div>

      {/* -----------------------------------------------------------
          ADS / NOTES / ANNOUNCEMENTS
      ----------------------------------------------------------- */}
      <div className="bg-blue-50 p-6 rounded-xl shadow border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2">📢 Announcements & Tips</h3>

        <ul className="list-disc ml-6 text-gray-700 space-y-1">
          <li>Upgrade to PLUS and multiply your daily SQL validations ×10</li>
          <li>New: support for BigQuery SQL dialect</li>
          <li>Tip: Keep your JOINs properly aligned for better readability</li>
          <li>Coming soon: AI auto-fix suggestions for your SQL scripts</li>
        </ul>
      </div>

    </div>
  );
}
