import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";
import { Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import logoMetis from "../../assets/images/metis_logo_250.png";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  // --------------------------------------------------
  // Query params → default plan = "basic"
  // --------------------------------------------------
  const params = new URLSearchParams(location.search);
  const selectedPlan = params.get("plan") || "basic";

  const [planData, setPlanData] = useState(null);

  // --------------------------------------------------
  // Form fields
  // --------------------------------------------------
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // --------------------------------------------------
  // Toggles
  // --------------------------------------------------
  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  // --------------------------------------------------
  // Messages
  // --------------------------------------------------
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------------------------
  // Load plan from API
  // --------------------------------------------------
  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await API.get("/plans/");
        const plan = res.data.find((p) => p.plan === selectedPlan);
        setPlanData(plan);
      } catch (err) {
        setError("Unable to load plan information.");
        console.error(err);
      }
    }
    loadPlan();
  }, [selectedPlan]);

  // --------------------------------------------------
  // Email validation
  // --------------------------------------------------
  const validateEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // --------------------------------------------------
  // Submit handler
  // --------------------------------------------------
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) return setError("Name is required.");
    if (!validateEmail(email)) return setError("Invalid email format.");
    if (password.length < 8)
      return setError("Password must be at least 8 characters.");
    if (password !== confirm)
      return setError("Passwords do not match.");

    try {
      const payload = {
        name,
        email,
        password,
        plan: selectedPlan,
      };

      await API.post("/auth/user-register", payload);
      setSuccess("Account created successfully!");
    } catch (err) {
      console.error(err);
      setError("Account created, but welcome email could not be sent.");
    } finally {
      setTimeout(() => navigate("/login"), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white w-full max-w-3xl rounded-2xl shadow-lg p-8 md:p-12 grid md:grid-cols-2 gap-10"
      >

        {/* ================================
            LEFT – PLAN CARD + LOGO
        ================================= */}
        <div>

          {/* LOGO → HOME */}
          <div className="mb-6">
            <Link to="/">
              <img
                src={logoMetis}
                alt="Metis Home"
                className="h-16 cursor-pointer hover:opacity-90 transition"
              />
            </Link>
          </div>

          <h2 className="text-2xl font-bold text-blue-700 mb-3">
            Selected Plan
          </h2>

          {planData ? (
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl shadow-sm">
              <h3 className="text-xl font-bold text-blue-800">
                {planData.plan.toUpperCase()}
              </h3>

              <p className="text-4xl font-extrabold mt-2">
                {planData.monthly_price > 0
                  ? `$${planData.monthly_price}/mo`
                  : "FREE"}
              </p>

              <ul className="mt-4 space-y-2 text-sm">
                {Array.isArray(planData.features) &&
                  planData.features.map((f, i) => (
                    <li key={i} className="flex gap-2 items-center">
                      <CheckCircle className="text-green-600" size={18} />
                      {f}
                    </li>
                  ))}
              </ul>

              {planData.is_budget_plan && (
                <p className="mt-4 p-3 bg-yellow-100 border border-yellow-200 text-yellow-800 text-sm rounded-lg">
                  This is a corporate plan. Registration must be handled by our
                  sales team.
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-500">Loading plan...</p>
          )}
        </div>

        {/* ================================
            RIGHT – REGISTER FORM
        ================================= */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Create your account
          </h2>

          {error && (
            <div className="flex gap-2 bg-red-100 border border-red-200 text-red-700 p-3 rounded-lg mb-3 text-sm">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="flex gap-2 bg-green-100 border border-green-200 text-green-700 p-3 rounded-lg mb-3 text-sm">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleRegister}>
            <div>
              <label className="text-sm font-medium">Full Name</label>
              <input
                type="text"
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-1 border rounded-lg p-2"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 border rounded-lg p-2"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">Password</label>
              <div className="flex items-center border rounded-lg p-2 mt-1 bg-gray-50">
                <input
                  type={showPass ? "text" : "password"}
                  className="flex-1 bg-transparent outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="text-gray-500"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Confirm Password</label>
              <div className="flex items-center border rounded-lg p-2 mt-1 bg-gray-50">
                <input
                  type={showPass2 ? "text" : "password"}
                  className="flex-1 bg-transparent outline-none"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass2(!showPass2)}
                  className="text-gray-500"
                >
                  {showPass2 ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!planData?.is_budget_plan ? (
              <button
                type="submit"
                className="w-full bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition font-semibold"
              >
                Create Account
              </button>
            ) : (
              <p className="text-center text-red-600 font-medium mt-4">
                Corporate plan must be approved by our team.
              </p>
            )}
          </form>

          <p className="text-sm text-center mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

      </motion.div>
    </div>
  );
}
