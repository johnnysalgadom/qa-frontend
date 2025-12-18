import React from "react";
import { Link } from "react-router-dom";
import logoSouthtech from "../../assets/images/southtech_logo.png";
import {
  ShieldCheck,
  Code2,
  Bug,
  GraduationCap,
  Zap,
  Clock,
  DollarSign,
} from "lucide-react";

export default function Home() {
  return (
    <div className="w-full min-h-screen bg-white">

      {/* =====================================================
            HERO
      ===================================================== */}
      <section className="relative min-h-screen bg-gradient-to-br from-sky-100 via-blue-100 to-sky-200 flex flex-col">

        {/* HEADER (MOBILE FRIENDLY) */}
        <div className="flex justify-between items-center px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <img
              src={logoSouthtech}
              alt="SouthTech Software Solutions"
              className="h-10 md:h-14"
            />
            <div className="leading-tight hidden sm:block">
              <p className="text-xs md:text-sm font-semibold text-blue-900">
                SouthTech Software Solutions LLC
              </p>
              <p className="text-[11px] md:text-xs text-blue-700">
                Product: Metis QA Engine
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="px-4 py-2 rounded-lg border border-blue-700 text-blue-700 text-sm font-medium hover:bg-blue-700 hover:text-white transition"
          >
            Login
          </Link>
        </div>

        {/* HERO CONTENT */}
        <div className="flex-1 flex items-center">
          <div className="max-w-6xl mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-10 items-center">

            {/* TEXT */}
            <div className="text-center md:text-left">
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-blue-900 leading-tight">
                AI-powered SQL & Code Validation
              </h1>

              <p className="mt-4 md:mt-6 text-base sm:text-lg md:text-xl text-blue-800 leading-relaxed">
                Detect OWASP vulnerabilities, performance bottlenecks, and
                clean-code anti-patterns in seconds.
              </p>

              <div className="mt-6 md:mt-8 flex flex-col sm:flex-row gap-4 items-center md:items-start">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-3 md:px-10 md:py-4 bg-blue-700 text-white rounded-xl text-base md:text-lg font-semibold shadow-lg hover:bg-blue-800 transition"
                >
                  Register Free
                </Link>

                <span className="text-xs md:text-sm text-blue-700">
                  No credit card required
                </span>
              </div>
            </div>

            {/* MOCKUP */}
            <div className="flex justify-center">
              <div className="bg-white rounded-2xl shadow-xl border p-5 md:p-6 w-full max-w-sm">
                <p className="text-xs text-gray-500 mb-2">
                  Real-time Analysis
                </p>

                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl md:text-5xl font-bold text-green-600">
                    87
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Overall Score</p>
                    <p className="text-xs font-semibold text-green-700">
                      Security & Performance
                    </p>
                  </div>
                </div>

                <ul className="text-xs md:text-sm text-gray-700 space-y-1">
                  <li>⚠ OWASP A03: Injection risk detected</li>
                  <li>⚠ N+1 query pattern found</li>
                  <li>✔ Secure deserialization verified</li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================
            WHY METIS
      ===================================================== */}
      <section className="py-16 px-4 md:px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">

          <h2 className="text-2xl md:text-3xl font-bold text-center text-blue-900 mb-12">
            Why Metis vs Manual Reviews?
          </h2>

          <div className="grid md:grid-cols-3 gap-8 text-center">
            <CompareCard
              icon={<Clock size={36} />}
              title="Speed"
              metis="Seconds per analysis"
              manual="Hours or days"
            />

            <CompareCard
              icon={<DollarSign size={36} />}
              title="Cost"
              metis="Fixed & predictable"
              manual="Expensive & variable"
            />

            <CompareCard
              icon={<Zap size={36} />}
              title="Consistency"
              metis="Objective & repeatable"
              manual="Human error"
            />
          </div>
        </div>
      </section>

      {/* =====================================================
            WHO IS IT FOR
      ===================================================== */}
      <section className="py-16 px-4 md:px-6 bg-white">
        <div className="max-w-6xl mx-auto">

          <h2 className="text-2xl md:text-3xl font-bold text-center text-blue-900 mb-12">
            Built for Modern Tech Professionals
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <AudienceCard
              icon={<ShieldCheck size={38} />}
              title="Architects"
              desc="Design secure, scalable systems."
            />

            <AudienceCard
              icon={<Code2 size={38} />}
              title="Developers"
              desc="Catch issues before production."
            />

            <AudienceCard
              icon={<Bug size={38} />}
              title="QA Analysts"
              desc="Automate quality & security checks."
            />

            <AudienceCard
              icon={<GraduationCap size={38} />}
              title="Students"
              desc="Learn clean & secure coding."
            />
          </div>
        </div>
      </section>

      {/* =====================================================
            FOOTER
      ===================================================== */}
      <footer className="bg-blue-900 text-white text-center py-6 text-xs md:text-sm">
        <p>
          © {new Date().getFullYear()} Metis QA Engine — Operated by{" "}
          <a
            href="https://southtechsoftware.com"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-blue-200"
          >
            SouthTech Software Solutions LLC
          </a>
        </p>
      </footer>

    </div>
  );
}

/* =====================================================
      COMPONENTS
===================================================== */

function AudienceCard({ icon, title, desc }) {
  return (
    <div className="p-6 bg-gray-50 rounded-xl shadow hover:shadow-lg transition">
      <div className="flex justify-center mb-4 text-blue-700">
        {icon}
      </div>
      <h3 className="font-semibold text-base md:text-lg mb-2 text-blue-900">
        {title}
      </h3>
      <p className="text-gray-600 text-xs md:text-sm">
        {desc}
      </p>
    </div>
  );
}

function CompareCard({ icon, title, metis, manual }) {
  return (
    <div className="p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
      <div className="flex justify-center mb-4 text-blue-700">
        {icon}
      </div>
      <h3 className="font-semibold text-base md:text-lg mb-3 text-blue-900">
        {title}
      </h3>
      <p className="text-xs md:text-sm text-green-700 font-semibold">
        Metis: {metis}
      </p>
      <p className="text-xs md:text-sm text-red-600">
        Manual: {manual}
      </p>
    </div>
  );
}
