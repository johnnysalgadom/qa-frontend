import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";

export default function RolePermissionsPage() {
  const { token, logout } = useAuth();

  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [assigned, setAssigned] = useState([]);

  const [roleId, setRoleId] = useState(null);
  const [loading, setLoading] = useState(false);

  // -------------------------------
  // Load roles and permissions
  // -------------------------------
  async function loadBasics() {
    try {
      const [rRes, pRes] = await Promise.all([
        API.get("/roles", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        API.get("/permissions", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setRoles(rRes.data);
      setPermissions(pRes.data);

      if (rRes.data?.length > 0) {
        setRoleId(rRes.data[0].id);
      }

    } catch (e) {
      if (e.response?.status === 401) logout();
    }
  }

  // -------------------------------
  // Load assigned permissions for role
  // -------------------------------
  async function loadAssigned(id) {
    if (!id) return;
    setLoading(true);

    try {
      const res = await API.get(`/role-permissions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssigned(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBasics();
  }, []);

  useEffect(() => {
    loadAssigned(roleId);
  }, [roleId]);

  const assignedSet = new Set(assigned.map((a) => a.permission_id));

  // -------------------------------
  // Assign permission
  // -------------------------------
  async function assign(permissionId) {
    await API.post(
      "/role-permissions",
      { role_id: roleId, permission_id: permissionId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    loadAssigned(roleId);
  }

  // -------------------------------
  // Remove permission assignment
  // -------------------------------
  async function unassign(permissionId) {
    await API.delete(
      `/role-permissions/by-role/${roleId}/permission/${permissionId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    loadAssigned(roleId);
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Permission Assignment per Role</h2>

      {/* Role selector */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Role:</label>

        <select
          className="border rounded p-2"
          value={roleId || ""}
          onChange={(e) => setRoleId(Number(e.target.value))}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {/* Permissions list */}
      <div className="border rounded bg-white shadow p-4">
        <h3 className="font-semibold text-lg mb-3">Permissions</h3>

        {loading && <p>Loading...</p>}

        {!loading &&
          permissions.map((p) => {
            const isAssigned = assignedSet.has(p.id);

            return (
              <div
                key={p.id}
                className="
                  flex items-center justify-between
                  border rounded p-2 mb-1
                  bg-gray-50 hover:bg-gray-100 transition
                "
              >
                <div className="flex items-center gap-2">
                  {isAssigned && (
                    <span className="text-green-600 font-bold text-lg">✔</span>
                  )}

                  <div>
                    <p className="font-medium">{p.code}</p>
                    {p.description && (
                      <p className="text-xs text-gray-500">
                        {p.description}
                      </p>
                    )}
                  </div>
                </div>

                {isAssigned ? (
                  <button
                    onClick={() => unassign(p.id)}
                    className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    onClick={() => assign(p.id)}
                    className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                  >
                    Assign
                  </button>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
