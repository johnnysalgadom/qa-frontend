import React from "react";
import Chart from "react-apexcharts";

export default function SqlPerformanceHeatmap({ analyzer, onlyGauge = false, onlyHeatmap = false }) {
  if (!analyzer) return null;

  const score = analyzer?.average_score ?? 0;
  const details = analyzer?.details ?? [];

  // ------------------------
  // 1️⃣ COLOR SEGÚN SCORE
  // ------------------------
  function getScoreColor(v) {
    if (v >= 90) return "#28a745"; // verde
    if (v >= 70) return "#ffc107"; // amarillo
    if (v >= 40) return "#fd7e14"; // naranja
    return "#dc3545"; // rojo
  }

  // ------------------------
  // 2️⃣ CONFIG GAUGE (reutilizable)
  // ------------------------
  const gaugeOptions = {
    chart: {
      type: "radialBar",
      sparkline: { enabled: true },
    },
    colors: [getScoreColor(score)],
    plotOptions: {
      radialBar: {
        startAngle: -110,
        endAngle: 110,
        hollow: { size: "55%" },
        dataLabels: {
          name: {
            show: true,
            fontSize: "14px",
            color: "#333",
            offsetY: -10,
          },
          value: {
            show: true,
            fontSize: "26px",
            fontWeight: "bold",
            color: getScoreColor(score),
            offsetY: 5,
            formatter: () => `${score}`,
          },
        },
      },
    },
    labels: ["Performance Score"],
  };

  const gaugeSeries = [score];

  // ------------------------
  // 3️⃣ HEATMAP PREMIUM (reutilizable)
  // ------------------------
  const heatmapSeries = [
    {
      name: "Risk",
      data: details.map((d, idx) => ({
        x: `#${idx + 1}`,
        y: d.score ?? 0,
      })),
    },
  ];

  const heatmapOptions = {
    chart: {
      type: "heatmap",
      height: 300,
      toolbar: { show: false },
    },
    dataLabels: {
      enabled: true,
      style: { colors: ["#000"] },
      formatter: (val) => `${val}`,
    },
    plotOptions: {
      heatmap: {
        shadeIntensity: 0.5,
        radius: 4,
        colorScale: {
          ranges: [
            { from: 85, to: 100, name: "Excellent", color: "#3CCF4E" },
            { from: 70, to: 84, name: "Good", color: "#F7D154" },
            { from: 40, to: 69, name: "Warning", color: "#F79E39" },
            { from: 0, to: 39, name: "Critical", color: "#F24C4C" },
          ],
        },
      },
    },
    stroke: {
      width: 1,
      colors: ["#fff"],
    },
    xaxis: {
      title: { text: "Statements", style: { fontWeight: 600 } },
      labels: { style: { fontSize: "12px" } },
    },
    yaxis: { labels: { show: false } },
    tooltip: {
      enabled: true,
      y: {
        formatter: (val, tooltip) => {
          const idx = tooltip.dataPointIndex;
          const stmt = details[idx]?.statement || "";
          return `Score: ${val}\n\n${stmt.substring(0, 200)}...`;
        },
      },
    },
  };

  // ----------------------------------------------------------------
  // 🎯 MODOS ESPECIALES
  // ----------------------------------------------------------------

  // Solo GAUGE
  if (onlyGauge) {
    return (
      <div className="bg-white p-5 rounded-xl border shadow">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">
          🔵 Script Global Performance
        </h3>
        <div className="flex justify-center">
          <Chart options={gaugeOptions} series={gaugeSeries} type="radialBar" width="350" />
        </div>
      </div>
    );
  }

  // Solo HEATMAP
  if (onlyHeatmap) {
    return (
      <div className="bg-white p-5 rounded-xl border shadow">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">
          🔥 Heatmap of Sentences (Map of Risk)
        </h3>

        {details.length === 0 ? (
          <p className="text-gray-500 text-sm">No sentences to analyze.</p>
        ) : (
          <Chart options={heatmapOptions} series={heatmapSeries} type="heatmap" height="320" />
        )}
      </div>
    );
  }

  // ----------------------------------------------------------------
  // Modo normal (ambos)
  // ----------------------------------------------------------------
  return (
    <div className="space-y-8">

      {/* GAUGE */}
      <div className="bg-white p-5 rounded-xl border shadow">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">
          🔵 Script Global Performance
        </h3>
        <div className="flex justify-center">
          <Chart options={gaugeOptions} series={gaugeSeries} type="radialBar" width="350" />
        </div>
      </div>

      {/* HEATMAP */}
      <div className="bg-white p-5 rounded-xl border shadow">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">
          🔥 Heatmap of Sentences (Map of Risk)
        </h3>

        {details.length === 0 ? (
          <p className="text-gray-500 text-sm">No sentences to analyze.</p>
        ) : (
          <Chart options={heatmapOptions} series={heatmapSeries} type="heatmap" height="320" />
        )}
      </div>
    </div>
  );
}
