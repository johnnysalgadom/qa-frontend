import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api/auth";
import API from "../services/api";
import { Eye, EyeOff } from "lucide-react";

function Register() {
  const [name, setName] = useState("");
  const [isNameValid, setIsNameValid] = useState(true);

  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(true);

  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [clientId, setClientId] = useState("");
  const [clients, setClients] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  // -----------------------------
  // Validate email format
  // -----------------------------
  const validateEmail = (value) => {
    const regex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(value);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setIsEmailValid(!value || validateEmail(value));
    setError("");
  };

  // -----------------------------
  // Validate name (max 120)
  // -----------------------------
  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);

    if (!value.trim() || value.length > 120) {
      setIsNameValid(false);
    } else {
      setIsNameValid(true);
    }

    setError("");
  };

  // -----------------------------
  // Load clients list
  // -----------------------------
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await API.get("/default-clients");
        setClients(res.data);
      } catch (err) {
        console.error("Error loading clients:", err);
        setError("Unable to load clients list.");
      }
    };
    fetchClients();
  }, []);

  // -----------------------------
  // Submit form
  // -----------------------------
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (name.length > 120) {
      setError("Name cannot exceed 120 characters.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Invalid email format.");
      return;
    }

    if (!clientId) {
      setError("Please select a client.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await registerUser(email, password, clientId, name);
      setSuccess("User successfully registered.");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Create Account
        </h1>

        <form onSubmit={handleRegister} className="space-y-4">

          {/* NAME */}
          <input
            name="name"
            type="text"
            placeholder="Full name"
            maxLength={120}
            className={`w-full border p-2 rounded-lg ${
              !isNameValid ? "border-red-500" : ""
            }`}
            value={name}
            onChange={handleNameChange}
            required
          />
          {!isNameValid && (
            <p className="text-red-500 text-xs ml-1">
              Name is required and must not exceed 120 characters.
            </p>
          )}

          {/* EMAIL */}
          <input
            name="email"
            type="email"
            placeholder="Email address"
            className={`w-full border p-2 rounded-lg ${
              !isEmailValid ? "border-red-500" : ""
            }`}
            value={email}
            onChange={handleEmailChange}
            required
          />
          {!isEmailValid && (
            <p className="text-red-500 text-xs ml-1">
              Invalid email format.
            </p>
          )}

          {/* PASSWORD */}
          <div className="relative">
            <input
              name="password"
              type={showPass ? "text" : "password"}
              placeholder="Password"
              className="w-full border p-2 rounded-lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-gray-600"
            >
              {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="relative">
            <input
              name="confirmPassword"
              type={showConfirmPass ? "text" : "password"}
              placeholder="Confirm password"
              className="w-full border p-2 rounded-lg"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPass(!showConfirmPass)}
              className="absolute right-3 top-2.5 text-gray-600"
            >
              {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* CLIENT SELECT */}
          <select
            name="clientId"
            className="w-full border p-2 rounded-lg"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
          >
            <option value="">Select a client</option>
            {clients.map((c) => (
              <option key={c.id_hash} value={c.id_hash}>
                {c.name}
              </option>
            ))}
          </select>

          {/* MESSAGES */}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-600 text-sm">{success}</p>}

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
          >
            Register
          </button>
        </form>

        <p className="text-sm text-center mt-4">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
