import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function RolesPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", default: 0 });
  const [editing, setEditing] = useState(null);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/roles", { headers: { Authorization: `Bearer ${token}` } });
      setRows(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  function onNew() {
    setEditing(null);
    setForm({ name: "", description: "", default: 0 });
    setOpen(true);
  }
  function onEdit(r) {
    setEditing(r);
    setForm({ name: r.name, description: r.description || "", default: r.default || 0 });
    setOpen(true);
  }
  async function onDelete(r) {
    if (!confirm(`¿Eliminar rol ${r.name}?`)) return;
    await API.delete(`/roles/${r.id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchData();
  }
  async function onSubmit(e) {
    e.preventDefault();
    const payload = { ...form, default: Number(form.default) };
    const headers = { Authorization: `Bearer ${token}` };
    if (editing) await API.put(`/roles/${editing.id}`, payload, { headers });
    else await API.post("/roles", payload, { headers });
    setOpen(false);
    fetchData();
  }

  const columns = [
    { key: "id", header: "ID" },
    { key: "name", header: "Nombre" },
    { key: "description", header: "Descripción" },
    { key: "default", header: "Default" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Roles</h2>
        <button onClick={onNew} className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800">Nuevo</button>
      </div>
      {loading ? <p>Cargando...</p> : <DataTable columns={columns} data={rows} onEdit={onEdit} onDelete={onDelete} />}

      <Modal open={open} title={editing ? "Editar Rol" : "Nuevo Rol"} onClose={() => setOpen(false)}>
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Nombre</label>
            <input className="w-full border rounded p-2" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Descripción</label>
            <input className="w-full border rounded p-2" value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium">Es default</label>
            <select className="w-full border rounded p-2" value={form.default} onChange={(e)=>setForm({...form, default:e.target.value})}>
              <option value={0}>No</option>
              <option value={1}>Sí</option>
            </select>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button type="button" onClick={()=>setOpen(false)} className="px-4 py-2 rounded border">Cancelar</button>
            <button type="submit" className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">{editing ? "Actualizar" : "Crear"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
