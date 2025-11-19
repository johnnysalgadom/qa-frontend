import React from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle,
  Shield,
  Database,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 overflow-hidden">

      {/* ============================================================
          HERO SECTION – ANIMATED
      ============================================================ */}
      <section className="relative bg-gradient-to-br from-blue-700 to-blue-900 text-white py-24 px-6">

        {/* WAVE BOTTOM */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-[0]">
          <svg
            className="relative block w-full h-16"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 50"
          >
            <path
              fill="#f9fafb"
              d="M0,0 C360,50 1080,0 1440,50 L1440,00 L0,0 Z"
            ></path>
          </svg>
        </div>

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
            Intelligent SQL validation, security auditing, and performance
            optimization powered by AI + Deep Rules Engine.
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
              Access Your Account <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          ABOUT SERVICE – ANIMATED CARDS
      ============================================================ */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 text-center">

          {[
            {
              icon: <Shield size={45} className="mx-auto text-blue-700 mb-4" />,
              title: "Security & OWASP Validation",
              desc: "Detect vulnerabilities and injection risks with deep security rules.",
            },
            {
              icon: <Database size={45} className="mx-auto text-blue-700 mb-4" />,
              title: "SQL Standards Compliance",
              desc: "Validate formatting rules, joins, indentation and naming conventions.",
            },
            {
              icon: (
                <BarChart3 size={45} className="mx-auto text-blue-700 mb-4" />
              ),
              title: "AI Performance Heatmaps",
              desc: "Identify heavy queries, missing indexes and bottlenecks instantly.",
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

      {/* ============================================================
          PRICING – PREMIUM ANIMATED
      ============================================================ */}
      <section className="bg-white py-20 px-6">
        <h2 className="text-3xl font-bold text-center text-blue-800 mb-12">
          Pricing Plans
        </h2>

        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">

          {/* ---------- PLAN COMPONENT MAP ---------- */}
          {[
            {
              name: "Basic",
              price: "$9/mo",
              highlight: false,
              features: [
                "SQL validation",
                "Standard rules engine",
                "Limited performance scoring",
              ],
            },
            {
              name: "Plus",
              price: "$29/mo",
              highlight: true,
              features: [
                "Everything in Basic",
                "Full performance analyzer",
                "Heatmap + Explain Plan",
                "Multi-dialect support",
              ],
            },
            {
              name: "Corporate",
              price: "Custom",
              highlight: false,
              features: [
                "Dedicated deployment",
                "Full AI analysis suite",
                "SLA & Support 24/7",
              ],
            },
          ].map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.25 }}
              className={`p-8 rounded-2xl shadow-lg border
                ${plan.highlight ? "border-blue-700 scale-105 bg-blue-50" : "bg-gray-50"}
              `}
            >
              <h3 className="text-2xl font-bold text-blue-700 mb-3">
                {plan.name}
              </h3>
              <p className="text-4xl font-extrabold mb-6">{plan.price}</p>

              <ul className="space-y-3 text-sm">
                {plan.features.map((f, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" /> {f}
                  </li>
                ))}
              </ul>

              <Link
                to="/register"
                className="block mt-8 bg-blue-700 text-white text-center py-2 rounded-lg hover:bg-blue-800 transition"
              >
                {plan.highlight ? "Start Plus" : `Select ${plan.name}`}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============================================================
          WHO WE ARE – FADE IN
      ============================================================ */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-3xl font-bold text-blue-800 mb-4">Who We Are</h2>

          <p className="text-gray-700 text-lg mb-6">
            Metis QA Engine is a platform created by SouthTech Software
            Solutions LLC, specializing in QA automation, secure development,
            SQL validation and AI-powered optimization.
          </p>

          <p className="text-gray-600">
            Our mission is to help companies deliver safer, faster and more
            reliable systems by automating code quality at scale.
          </p>
        </motion.div>
      </section>

      {/* ============================================================
          FOOTER
      ============================================================ */}
      <footer className="bg-blue-900 text-white text-center py-6">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          © {new Date().getFullYear()} Metis QA Engine — SouthTech Software Solutions LLC
        </motion.p>
      </footer>
    </div>
  );
}
