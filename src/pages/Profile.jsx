import React, { useState, useEffect } from "react";
import API from "../services/api";

function Profile() {
  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    role: "",
    client: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================
  // LOAD PROFILE
  // ==========================
  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await API.get("/users/user-profile/profile");
        setUserProfile(res.data);
      } catch (err) {
        console.error("Error fetching profile", err);
        setError("Could not load user profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  // ==========================
  // UPDATE PROFILE (only name)
  // ==========================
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

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">User Profile</h2>

      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md">

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* NAME (editable) */}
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

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
