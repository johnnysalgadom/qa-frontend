import React, { useState, useEffect } from "react";
import jwt_decode from "jwt-decode";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CONFIG } from "../config";
import { motion } from "framer-motion";
import logoMetis from "../../assets/images/metis_logo_250.png";
import { Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const { login, setToken, setUser, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // Redirect if already logged in
  // --------------------------------------------------
  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  // --------------------------------------------------
  // Handle OAuth login with token in URL
  // --------------------------------------------------
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (token) {
      try {
        setToken(token);
        const decoded = jwt_decode(token);

        setUser({
          email: decoded.sub,
          client_id: decoded.client_id,
          role: decoded.role,
          exp: decoded.exp,
        });

        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("Error processing token:", err);
      }
    }
  }, [location, navigate, setToken, setUser]);

  // --------------------------------------------------
  // Manual login
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = await login(email, password);
      const token = data.access_token || data.token;

      setToken(token);
      setUser(data.user || { email });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = `${CONFIG.apiUrl}/auth/google/login`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100 p-4">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="bg-white shadow-xl p-10 rounded-2xl w-full max-w-md border border-gray-200"
      >

        {/* LOGO (clickable -> Home) */}
        <div className="text-center mb-8">
          <Link to="/">
            <img
              src={logoMetis}
              alt="Metis Home"
              className="mx-auto h-14 mb-5 cursor-pointer hover:opacity-90 transition"
            />
          </Link>

          <h2 className="text-3xl font-bold text-blue-800">
            Welcome Back
          </h2>

          <p className="text-gray-600 text-sm mt-1">
            Sign in to access your workspace
          </p>
        </div>

        {/* ------------------ FORM ------------------ */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* EMAIL */}
          <div>
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <div className="flex items-center mt-1 border rounded-lg p-3 bg-gray-50">
              <Mail size={18} className="text-gray-400 mr-2" />
              <input
                type="email"
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="example@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm font-semibold text-gray-700">Password</label>
            <div className="flex items-center mt-1 border rounded-lg p-3 bg-gray-50">
              <Lock size={18} className="text-gray-400 mr-2" />
              <input
                type={showPass ? "text" : "password"}
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="text-gray-500 ml-2"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 p-2 rounded">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            disabled={busy}
            type="submit"
            className="w-full flex justify-center items-center gap-2 bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition font-medium"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : "Sign In"}
          </button>
        </form>

        {/* Forgot password */}
        <div className="mt-4 text-center">
          <Link
            to="/forgot-password"
            className="text-blue-700 text-sm hover:underline"
          >
            Forgot your password?
          </Link>
        </div>

        <hr className="my-6" />

        {/* Google */}
        <button
          onClick={handleGoogle}
          className="w-full bg-white border flex items-center justify-center gap-2 
                     text-gray-700 px-4 py-2 rounded-lg shadow hover:bg-gray-50 transition"
        >
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="Google logo"
            className="w-5 h-5"
          />
          Sign in with Google
        </button>

        {/* Register */}
        <div className="mt-6 text-center">
          <span className="text-gray-600 text-sm">Don't have an account?</span>
          <Link
            to="/register?plan=basic"
            className="text-blue-700 font-medium ml-1 text-sm hover:underline"
          >
            Create an account
          </Link>
        </div>

      </motion.div>
    </div>
  );
}
