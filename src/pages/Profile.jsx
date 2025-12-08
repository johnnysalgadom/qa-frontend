import React, { useState, useEffect } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Crown, ArrowRight, ArrowDownCircle } from "lucide-react";

function Profile() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    role: "",
    client: "",
    plan: "",
  });

  const [planInfo, setPlanInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // LOAD PROFILE + PLAN  (extracted into reusable function)
  // =====================================================
  async function fetchProfile() {
    try {
      const res = await API.get("/users/user-profile/profile");
      setUserProfile(res.data);

      const planRes = await API.get(`/plans/${res.data.plan}`);
      setPlanInfo(planRes.data);

    } catch (err) {
      console.error("Error fetching profile", err);
      setError("Could not load user profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  // =====================================================
  // UPDATE PROFILE NAME
  // =====================================================
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!userProfile.name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      await API.put("/users/user-profile/profile", {
        name: userProfile.name,
      });

      setSuccess("Profile updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Error updating profile.");
    } finally {
      setSaving(false);
    }
  }

  // =====================================================
  // DOWNGRADE PLAN (update UI instantly without full reload)
  // =====================================================
  async function handleDowngrade() {
    if (!window.confirm("Are you sure you want to downgrade to BASIC?")) return;

    try {
      await API.post("/payments/downgrade");

      alert("Plan downgraded to BASIC.");

      await refreshUser();   // Refresh JWT user data
      await fetchProfile();   // Reload UI with new plan

    } catch (err) {
      console.log(err);
      alert(err.response?.data?.detail || "Error performing downgrade.");
    }
  }

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full">

      {/* ==========================
          LEFT — PROFILE FORM
      =========================== */}
      <div className="bg-white p-6 rounded-xl shadow-md w-full md:w-1/2 max-w-md">
        <h2 className="text-2xl font-bold text-blue-800 mb-4">User Profile</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* NAME */}
          <div>
            <label className="font-bold block">Name:</label>
            <input
              type="text"
              className="w-full border p-2 rounded-lg"
              value={userProfile.name}
              maxLength={128}
              onChange={(e) =>
                setUserProfile({ ...userProfile, name: e.target.value })
              }
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="font-bold block">Email:</label>
            <div className="w-full border p-2 rounded-lg bg-gray-100">
              {userProfile.email}
            </div>
          </div>

          {/* ROLE */}
          <div>
            <label className="font-bold block">Role:</label>
            <div className="w-full border p-2 rounded-lg bg-gray-100">
              {userProfile.role}
            </div>
          </div>

          {/* CLIENT */}
          <div>
            <label className="font-bold block">Client:</label>
            <div className="w-full border p-2 rounded-lg bg-gray-100">
              {userProfile.client}
            </div>
          </div>

          {/* MESSAGES */}
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {success && <p className="text-green-600 text-sm">{success}</p>}

          {/* SAVE BUTTON */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>

      {/* ==========================
          RIGHT — PLAN INFO
      =========================== */}
      <div className="bg-white p-6 rounded-xl shadow-md w-full md:w-1/2 max-w-md">
        <h2 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
          <Crown className="text-yellow-500" /> Current Plan
        </h2>

        {!planInfo ? (
          <p>Loading plan info...</p>
        ) : (
          <div>
            {/* PLAN NAME */}
            <h3 className="text-2xl font-semibold text-blue-700 capitalize">
              {planInfo.description} Plan
            </h3>

            {/* FEATURES */}
            <ul className="mt-3 space-y-2 text-gray-700">
              {planInfo.features?.map((f, i) => (
                <li key={i}>✔ {f}</li>
              ))}
            </ul>

            {/* LIMITS */}
            <div className="mt-4 bg-blue-50 p-4 rounded-lg">
              <p>SQL Daily Limit: <b>{planInfo.sql_daily_limit}</b></p>
              <p>Code Daily Limit: <b>{planInfo.code_daily_limit}</b></p>
              <p>Free Days: <b>{planInfo.free_days}</b></p>
              <p className="mt-2">
                <b>Price:</b> ${planInfo.monthly_price} / month
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-6 flex flex-col gap-3">
              {userProfile.plan === "basic" ? (
                <button
                  onClick={() => navigate("/upgrade")}
                  className="bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 flex items-center justify-center gap-2"
                >
                  Upgrade to PLUS <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  onClick={handleDowngrade}
                  className="bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                >
                  Downgrade to BASIC <ArrowDownCircle size={18} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default Profile;
