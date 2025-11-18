import React, { useState, useEffect } from "react";
import jwt_decode from "jwt-decode";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CONFIG } from "../config";

export default function Login() {
  const { login, setToken, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // ---------------------------------------------
  // Handle login with token in URL (Google OAuth)
  // ---------------------------------------------
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (token) {
      try {
        setToken(token);
        const decoded = jwt_decode(token);

        const userObj = {
          email: decoded.sub,
          client_id: decoded.client_id,
          role: decoded.role,
          exp: decoded.exp,
        };

        setUser(userObj);
        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("Error processing token:", err);
      }
    }
  }, [location, navigate, setToken, setUser]);

  // ---------------------------------------------
  // Manual login handler
  // ---------------------------------------------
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
      console.error("Auth error:", err);
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Authentication error"
      );
    } finally {
      setBusy(false);
    }
  };

  // Google OAuth button
  const handleGoogle = () => {
    window.location.href = `${CONFIG.apiUrl}/auth/google/login`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow w-full max-w-md">

        <h2 className="text-2xl font-bold mb-4 text-center">
          {isRegister ? "Create Account" : "Sign In"}
        </h2>

        {/* ------------------ FORM ------------------ */}
        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />

          {/* Error message */}
          {error && <div className="text-red-600 text-sm">{error}</div>}

          <button
            disabled={busy}
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            {busy ? "Processing..." : isRegister ? "Register" : "Sign In"}
          </button>
        </form>

        {/* ------------------ FORGOT PASSWORD ------------------ */}
        {!isRegister && (
          <div className="mt-3 text-center">
            <Link
              to="/forgot-password"
              className="text-blue-600 text-sm hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
        )}

        {/* ------------------ REGISTER LINK ------------------ */}
        <div className="text-center mt-4 text-sm text-gray-500">
          {isRegister ? (
            <p>
              Already have an account?{" "}
              <button
                onClick={() => setIsRegister(false)}
                className="text-blue-600 hover:underline"
              >
                Sign in
              </button>
            </p>
          ) : (
            <p>
              Don’t have an account?{" "}
              <Link to="/register" className="text-blue-600 hover:underline">
                Register
              </Link>
            </p>
          )}
        </div>

        {/* ------------------ GOOGLE SIGN-IN ------------------ */}
        <div className="flex flex-col items-center justify-center text-gray-100 mt-4">
          <button
            onClick={handleGoogle}
            className="bg-white border flex items-center justify-center gap-2 
                       text-gray-700 px-4 py-2 rounded shadow hover:bg-gray-50 transition"
          >
            <img
              src="https://developers.google.com/identity/images/g-logo.png"
              alt="Google logo"
              className="w-5 h-5"
            />
            Sign in with Google
          </button>
        </div>

      </div>
    </div>
  );
}
