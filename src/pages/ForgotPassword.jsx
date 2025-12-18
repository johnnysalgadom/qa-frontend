import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { Mail, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import logoMetis from "../../assets/images/metis_logo_250.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!email.trim()) {
      setErrorMsg("Email is required.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    try {
      setSending(true);
      await API.post(
        `/auth/forgot-password?email=${encodeURIComponent(email.trim())}`
      );

      setSuccessMsg(
        "If this email exists in our system, a reset link has been sent. Please check your inbox."
      );
    } catch (err) {
      console.error(err);
      setSuccessMsg(
        "If this email exists in our system, a reset link has been sent. Please check your inbox."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">

      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 space-y-4">

        {/* LOGO → HOME */}
        <div className="text-center mb-2">
          <Link to="/">
            <img
              src={logoMetis}
              alt="Metis Home"
              className="mx-auto h-16 cursor-pointer hover:opacity-90 transition"
            />
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-center text-blue-800">
          Forgot your password?
        </h1>

        <p className="text-gray-600 text-sm text-center">
          Enter your registered email address and we will send you a link to reset your password.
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
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <div className="mt-1 flex items-center border rounded-lg px-3 py-2 bg-gray-50">
              <Mail className="w-4 h-4 text-gray-400 mr-2" />
              <input
                type="email"
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full flex items-center justify-center gap-2 bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-60 text-sm"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending reset link...
              </>
            ) : (
              "Send reset link"
            )}
          </button>
        </form>

        <div className="text-xs text-gray-500 text-center">
          <p>
            Remembered your password?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-700 hover:underline"
            >
              Back to login
            </button>
          </p>
        </div>

        <div className="text-[11px] text-gray-400 text-center mt-2">
          You will receive an email with a secure link that will be valid for a limited time.
        </div>

      </div>
    </div>
  );
}
