import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";

export default function RoleMenusPage() {
  const { token, logout } = useAuth();

  const [roles, setRoles] = useState([]);
  const [menus, setMenus] = useState([]);
  const [assigned, setAssigned] = useState([]);

  const [roleId, setRoleId] = useState(null);
  const [loading, setLoading] = useState(false);

  // -------------------------------
  // Load roles and menus
  // -------------------------------
  async function loadBasics() {
    try {
      const [rRes, mRes] = await Promise.all([
        API.get("/roles", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/menus", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      // Sort menus by order_number for nicer display
      const sortedMenus = mRes.data.sort(
        (a, b) => (a.order_number || 0) - (b.order_number || 0)
      );

      setRoles(rRes.data);
      setMenus(sortedMenus);

      if (rRes.data?.length > 0) {
        setRoleId(rRes.data[0].id);
      }

    } catch (e) {
      if (e.response?.status === 401) logout();
    }
  }

  // -------------------------------
  // Load assigned menus for role
  // -------------------------------
  async function loadAssigned(id) {
    if (!id) return;
    setLoading(true);
    try {
      const res = await API.get(`/role-menus/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssigned(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBasics(); }, []);
  useEffect(() => { loadAssigned(roleId); }, [roleId]);

  const assignedSet = new Set(assigned.map((a) => a.menu_id));

  // -------------------------------
  // Assign menu
  // -------------------------------
  async function assign(menuId) {
    await API.post(
      "/role-menus",
      { role_id: roleId, menu_id: menuId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    loadAssigned(roleId);
  }

  // -------------------------------
  // Remove menu assignment
  // -------------------------------
  async function unassign(menuId) {
    await API.delete(`/role-menus/by-role/${roleId}/menu/${menuId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    loadAssigned(roleId);
  }

  // -------------------------------
  // Build hierarchical tree from flat menu list
  // -------------------------------
  function buildTree(list, parent = null) {
    return list
      .filter((m) => (m.parent_id || null) === parent)
      .map((m) => ({
        ...m,
        children: buildTree(list, m.id),
      }));
  }

  const menuTree = buildTree(menus);

  // -------------------------------
  // Recursive renderer with indentation
  // -------------------------------
  function renderMenuTree(nodes, level = 0) {
    return nodes.map((node) => {
      const isAssigned = assignedSet.has(node.id);

      return (
        <div key={node.id}>
          <div
            className="
              flex items-center justify-between border rounded p-2
              bg-gray-50 hover:bg-gray-100 transition
              mb-1
            "
            style={{ paddingLeft: `${level * 20 + 8}px` }}
          >
            <div className="flex items-center gap-2">
              {/* ✔ icon if assigned */}
              {isAssigned && (
                <span className="text-green-600 font-bold text-lg">✔</span>
              )}

              <span className="font-medium">{node.title}</span>

              {node.route && (
                <span className="text-xs text-gray-500">({node.route})</span>
              )}
            </div>

            {isAssigned ? (
              <button
                onClick={() => unassign(node.id)}
                className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
              >
                Remove
              </button>
            ) : (
              <button
                onClick={() => assign(node.id)}
                className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
              >
                Assign
              </button>
            )}
          </div>

          {/* Recursively render children */}
          {node.children.length > 0 && renderMenuTree(node.children, level + 1)}
        </div>
      );
    });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Menu Assignment per Role</h2>

      {/* Selector de Rol */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Role:</label>

        <select
          className="border rounded p-2"
          value={roleId || ""}
          onChange={(e) => setRoleId(Number(e.target.value))}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      {/* Lista jerárquica */}
      <div className="border rounded bg-white shadow p-4">
        <h3 className="font-semibold text-lg mb-3">Menus</h3>

        {loading ? <p>Loading...</p> : renderMenuTree(menuTree)}
      </div>
    </div>
  );
}
