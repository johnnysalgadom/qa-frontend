import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import {
  CheckCircle,
  Shield,
  Database,
  BarChart3,
  ArrowRight,
  Mail,
} from "lucide-react";
import { motion } from "framer-motion";

// Modal simple
// Modal de Contact Sales conectado al backend
function CorporateModal({ open, onClose }) {
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    setError("");
    setSent(false);

    if (!form.name || !form.email || !form.company) {
      setError("Name, Email and Company are required.");
      return;
    }

    try {
      setLoading(true);

      await API.post("/contact-sales", {
        name: form.name,
        email: form.email,
        company: form.company,
        plan: "Corporate",
        message: form.message,
      });

      setSent(true);
      setTimeout(() => {
        onClose();
        setForm({ name: "", company: "", email: "", message: "" });
        setSent(false);
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.detail || "Error sending request");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg animate-fadeIn">

        <h2 className="text-2xl font-bold mb-4 text-blue-700">
          Corporate Plan Request
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 border border-red-300 p-2 rounded mb-2 text-sm">
            {error}
          </div>
        )}

        {sent && (
          <div className="bg-green-100 text-green-700 border border-green-300 p-2 rounded mb-2 text-sm">
            Request sent successfully!
          </div>
        )}

        <div className="space-y-3">
          <input
            className="w-full border rounded p-2"
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            className="w-full border rounded p-2"
            placeholder="Company Name"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />

          <input
            className="w-full border rounded p-2"
            placeholder="Email Address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <textarea
            className="w-full border rounded p-2 h-28"
            placeholder="Message..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSend}
            disabled={loading}
            className="px-4 py-2 bg-blue-700 text-white rounded-lg flex items-center gap-2 hover:bg-blue-800 transition"
          >
            {loading ? "Sending..." : <><Mail size={16}/> Send Request</>}
          </button>
        </div>
      </div>
    </div>
  );
}


export default function Home() {
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [openCorporate, setOpenCorporate] = useState(false);

  // Fetch plans
  useEffect(() => {
    async function loadPlans() {
      try {
        const res = await API.get("/plans/list/public");
        setPlans(res.data);
      } catch (err) {
        console.error("Error loading plans", err);
      } finally {
        setLoadingPlans(false);
      }
    }
    loadPlans();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 overflow-hidden">

      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative bg-gradient-to-br from-blue-700 to-blue-900 text-white py-24 px-6">
        <div className="max-w-6xl mx-auto text-center relative z-10">

          <motion.h1
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-4xl md:text-6xl font-extrabold mb-6"
          >
            Metis QA Engine
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-lg md:text-xl text-blue-100 leading-relaxed mb-8 max-w-3xl mx-auto"
          >
            Intelligent SQL validation, security auditing, and performance optimization powered by AI.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.6 }}
          >
            <Link
              to="/login"
              className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-xl shadow-lg hover:bg-blue-50 transition inline-flex items-center gap-2"
            >
              Login to Metis <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ FEATURES ------------------------------ */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 text-center">

          {[
            {
              icon: <Shield size={45} className="mx-auto text-blue-700 mb-4" />,
              title: "Security & OWASP Validation",
              desc: "Detect vulnerabilities and security issues in SQL instantly.",
            },
            {
              icon: <Database size={45} className="mx-auto text-blue-700 mb-4" />,
              title: "SQL Standards Compliance",
              desc: "Validate indentation, joins, formatting, naming rules and more.",
            },
            {
              icon: <BarChart3 size={45} className="mx-auto text-blue-700 mb-4" />,
              title: "AI Performance Heatmaps",
              desc: "Detect heavy statements, missing indexes, and performance bottlenecks.",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2, duration: 0.6 }}
              className="p-6 bg-white rounded-xl shadow hover:shadow-xl hover:-translate-y-2 transition transform"
            >
              {item.icon}
              <h3 className="font-semibold text-xl mb-2">{item.title}</h3>
              <p className="text-gray-600">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ------------------------------ PRICING ------------------------------ */}
      <section className="bg-white py-20 px-6">
        <h2 className="text-3xl font-bold text-center text-blue-800 mb-12">
          Pricing Plans
        </h2>

        {loadingPlans ? (
          <p className="text-center text-gray-500">Loading plans…</p>
        ) : (
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.plan}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.25 }}
                className={`p-8 rounded-2xl shadow-lg border bg-gray-50
                  ${plan.is_default ? "border-blue-700 scale-105 bg-blue-50" : ""}
                `}
              >
                <h3 className="text-2xl font-bold text-blue-700 mb-3">
                  {plan.description}
                </h3>

                <p className="text-4xl font-extrabold mb-6">
                  {plan.is_budget_plan 
                    ? "Get a budget"
                    : plan.monthly_price === 0 ? "Free" : `$${plan.monthly_price}/mo`}
                </p>

                <ul className="space-y-3 text-sm">
                  {Array.isArray(plan.features) &&
                    plan.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle className="text-green-600" /> {f}
                      </li>
                    ))}
                </ul>

                {/* BUTTON */}
                {plan.is_budget_plan ? (
                  <button
                    onClick={() => setOpenCorporate(true)}
                    className="block mt-8 bg-blue-700 text-white text-center py-2 rounded-lg hover:bg-blue-800 transition"
                  >
                    &nbsp; Contact Sales &nbsp;
                  </button>
                ) : (
                  <Link
                    to={`/register?plan=${plan.plan}`}
                    className="block mt-8 bg-blue-700 text-white text-center py-2 rounded-lg hover:bg-blue-800 transition"
                  >
                    Select {plan.plan}
                  </Link>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------ WHO WE ARE ------------------------------ */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-3xl font-bold text-blue-800 mb-4">
            Who We Are
          </h2>

          <p className="text-gray-700 text-lg mb-6">
            Metis QA Engine is a platform built by SouthTech Software Solutions LLC,
            focused on secure development, QA automation, and SQL validation.
          </p>

          <p className="text-gray-600">
            We help companies achieve reliable, scalable, and secure software.
          </p>
        </motion.div>
      </section>

      {/* ------------------------------ FOOTER ------------------------------ */}
      <footer className="bg-blue-900 text-white text-center py-6">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          © {new Date().getFullYear()} Metis QA Engine — SouthTech Software Solutions LLC
        </motion.p>
      </footer>

      {/* ------------------------------ CORPORATE MODAL ------------------------------ */}
      <CorporateModal
        open={openCorporate}
        onClose={() => setOpenCorporate(false)}
      />
    </div>
  );
}
