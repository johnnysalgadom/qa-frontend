import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Zap, Crown } from "lucide-react";

export default function Upgrade() {
  const { token, refreshUser } = useAuth();
  const navigate = useNavigate();
  const paypalRef = useRef(null);

  const [plan, setPlan] = useState(null);
  const [loadingPayPal, setLoadingPayPal] = useState(true);

  const headers = { Authorization: `Bearer ${token}` };

  // ============================================================
  // 1. Load PLUS plan
  // ============================================================
  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await API.get("/plans/plus", { headers });
        setPlan(res.data);
      } catch (err) {
        console.error("Error loading plan:", err);
      }
    }
    loadPlan();
  }, []);

  // ============================================================
  // 2. Load PayPal SDK safely (no duplicates)
  // ============================================================
  useEffect(() => {
    if (!plan) return;

    // Already loaded?
    const existingScript = document.querySelector("script[src*='paypal.com/sdk/js']");
    if (existingScript) {
      existingScript.addEventListener("load", renderPayPalButton);
      setLoadingPayPal(false);
      renderPayPalButton();
      return;
    }

    // Load SDK once :: change client_id when producction environment
    const script = document.createElement("script");
    script.id = "paypal-sdk";
    script.src =
      "https://www.paypal.com/sdk/js?client-id=AVgJi-d1eXNgyvi7UoNJHmOMmHOrJIHm6D69-PqUwhLgxWXcatqxtTMpDxCdKMK9MUCt650b6zxCTNMH&currency=USD";
    script.async = true;
    script.onload = () => {
      setLoadingPayPal(false);
      renderPayPalButton();
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup listeners to avoid duplicate triggers
      script.removeEventListener("load", renderPayPalButton);
    };
  }, [plan]);

  // ============================================================
  // 3. Render PayPal Button (clean container to avoid duplication)
  // ============================================================
  function renderPayPalButton() {
    if (!window.paypal || !paypalRef.current) return;

    // Clean container to prevent duplicate buttons
    paypalRef.current.innerHTML = "";

    window.paypal
      .Buttons({
        style: {
          layout: "vertical",
          color: "blue",
          shape: "pill",
          label: "pay",
          height: 45,
        },

        createOrder: async () => {
          const res = await API.post(
            "/payments/create-order",
            { plan: "plus" },
            { headers }
          );
          return res.data.orderID;
        },

        onApprove: async (data) => {
          const res = await API.post(
            "/payments/capture-order",
            { orderID: data.orderID },
            { headers }
          );

          if (res.data.status === "COMPLETED") {
            alert("🎉 Payment successful! Welcome to PLUS.");
            await refreshUser();
            navigate("/dashboard");
          }
        },

        onCancel: () => alert("Payment cancelled."),
        onError: (err) => {
          console.error(err);
          alert("Payment error. Try again later.");
        },
      })
      .render(paypalRef.current);
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-extrabold text-center text-blue-800 mb-6"
      >
        Upgrade to <span className="text-blue-600">PLUS</span> 🚀
      </motion.h1>

      {!plan ? (
        <p className="text-center text-gray-500">Loading plan...</p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white shadow-xl rounded-2xl p-8 border"
        >
          {/* HEADER */}
          <div className="flex items-center gap-3 mb-4">
            <Crown className="text-yellow-500" size={30} />
            <h2 className="text-2xl font-bold text-blue-800">{plan.name} Plan</h2>
          </div>

          <p className="text-gray-600 mb-6">
            Unlock all premium features for professional QA workflows.
          </p>

          {/* FEATURES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
            {plan.features.map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-gray-800">
                <Shield className="text-blue-600" size={18} />
                <span>{f}</span>
              </div>
            ))}
          </div>

          {/* LIMITS */}
          <div className="bg-blue-50 p-4 rounded-lg shadow-inner mb-6">
            <p className="text-sm text-gray-800">
              <b>SQL Daily Limit:</b> {plan.sql_daily_limit}
            </p>
            <p className="text-sm text-gray-800">
              <b>Code Daily Limit:</b> {plan.code_daily_limit}
            </p>
            <p className="text-sm text-gray-800">
              <b>Free Trial Days:</b> {plan.free_days}
            </p>
          </div>

          {/* PRICE */}
          <div className="text-center mb-6">
            <p className="text-5xl font-extrabold text-blue-700">
              ${plan.monthly_price}
            </p>
            <p className="text-gray-500 text-sm">per month</p>
          </div>

          {/* PAYPAL BUTTON */}
          <div className="mt-6">
            {loadingPayPal ? (
              <p className="text-center text-gray-500">Loading PayPal…</p>
            ) : (
              <div ref={paypalRef} className="w-full flex justify-center"></div>
            )}
          </div>

          {/* FOOTER */}
          <div className="text-xs text-gray-500 mt-6 text-center">
            Payments securely processed by PayPal • Cancel anytime
          </div>
        </motion.div>
      )}
    </div>
  );
}
