import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import API from "../services/api";
import {
  Lock,
  Loader2,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

function useQuery() {
  const location = useLocation();
  return new URLSearchParams(location.search);
}

export default function ResetPassword() {
  const query = useQuery();
  const token = query.get("token") || "";
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!token) {
      setErrorMsg("Reset token is missing or invalid.");
      return;
    }

    if (!password.trim() || !confirm.trim()) {
      setErrorMsg("Both password fields are required.");
      return;
    }

    if (password !== confirm) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post(
        `/auth/reset-password?token=${encodeURIComponent(
          token
        )}&new_password=${encodeURIComponent(password)}`
      );

      setSuccessMsg("Your password has been reset successfully.");
      setPassword("");
      setConfirm("");

      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail;
      setErrorMsg(
        detail || "Unable to reset password. The link may have expired."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-4">
          <h1 className="text-2xl font-bold text-center text-blue-800">
            Reset password
          </h1>
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4 mt-0.5" />
            <p>Invalid or missing token. Please use the reset link you received by email.</p>
          </div>
          <div className="text-xs text-gray-500 text-center">
            <Link to="/forgot-password" className="text-blue-700 hover:underline">
              Request a new reset link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-4">
        <h1 className="text-2xl font-bold text-center text-blue-800">
          Create a new password
        </h1>
        <p className="text-gray-600 text-sm text-center">
          Choose a strong password that you don't use on other sites.
        </p>

        {successMsg && (
          <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg">
            <CheckCircle className="w-4 h-4 mt-0.5" />
            <p>{successMsg}</p>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* --- NEW PASSWORD --- */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              New password
            </label>

            <div className="mt-1 flex items-center border rounded-lg px-3 py-2 bg-gray-50 relative">
              <Lock className="w-4 h-4 text-gray-400 mr-2" />

              <input
                type={showPass ? "text" : "password"}
                className="flex-1 bg-transparent outline-none text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
              />

              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 text-gray-600 hover:text-gray-800"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* --- CONFIRM PASSWORD --- */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirm new password
            </label>

            <div className="mt-1 flex items-center border rounded-lg px-3 py-2 bg-gray-50 relative">
              <Lock className="w-4 h-4 text-gray-400 mr-2" />

              <input
                type={showConfirmPass ? "text" : "password"}
                className="flex-1 bg-transparent outline-none text-sm"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="********"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPass((v) => !v)}
                className="absolute right-3 text-gray-600 hover:text-gray-800"
              >
                {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-60 text-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating password...
              </>
            ) : (
              "Reset password"
            )}
          </button>
        </form>

        <div className="text-xs text-gray-500 text-center mt-2">
          If this link has expired, you can{" "}
          <Link to="/forgot-password" className="text-blue-700 hover:underline">
            request a new reset link
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
