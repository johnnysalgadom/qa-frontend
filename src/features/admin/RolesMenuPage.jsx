import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";

export default function RoleMenusPage() {
  const { token, logout } = useAuth();
  const [roles, setRoles] = useState([]);
  const [menus, setMenus] = useState([]);
  const [roleId, setRoleId] = useState(null);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadBasics() {
    try {
      const [rRes, mRes] = await Promise.all([
        API.get("/roles", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/menus", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setRoles(rRes.data);
      setMenus(mRes.data);
      if (rRes.data?.length) setRoleId(rRes.data[0].id);
    } catch (e) {
      if (e.response?.status === 401) logout();
    }
  }

  async function loadAssigned(id) {
    if (!id) return;
    setLoading(true);
    try {
      const res = await API.get(`/role-menus/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setAssigned(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBasics(); }, []);
  useEffect(() => { loadAssigned(roleId); }, [roleId]);

  async function assign(menuId) {
    await API.post("/role-menus", { role_id: roleId, menu_id: menuId }, { headers: { Authorization: `Bearer ${token}` } });
    loadAssigned(roleId);
  }
  async function unassign(roleMenuId) {
    await API.delete(`/role-menus/${roleMenuId}`, { headers: { Authorization: `Bearer ${token}` } });
    loadAssigned(roleId);
  }

  const assignedMenuIds = new Set(assigned.map(a => a.menu_id));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Asignación de Menús por Rol</h2>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Rol:</label>
        <select className="border rounded p-2" value={roleId || ""} onChange={(e)=>setRoleId(Number(e.target.value))}>
          {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-2">Menús disponibles</h3>
          <div className="space-y-2">
            {menus.filter(m => !assignedMenuIds.has(m.id)).map(m => (
              <div key={m.id} className="flex items-center justify-between border rounded p-2">
                <span>{m.title}</span>
                <button onClick={()=>assign(m.id)} className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700">Asignar</button>
              </div>
            ))}
            {menus.filter(m => !assignedMenuIds.has(m.id)).length === 0 && (
              <p className="text-sm text-gray-500">No hay menús disponibles</p>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Menús asignados</h3>
          <div className="space-y-2">
            {assigned.map(a => (
              <div key={a.id} className="flex items-center justify-between border rounded p-2">
                <span>#{a.id} – {a.menu?.title || a.menu_id}</span>
                <button onClick={()=>unassign(a.id)} className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700">Quitar</button>
              </div>
            ))}
            {assigned.length === 0 && (
              <p className="text-sm text-gray-500">No hay menús asignados</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
