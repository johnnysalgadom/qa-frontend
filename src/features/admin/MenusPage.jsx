import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function MenusPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "" });
  const [editing, setEditing] = useState(null);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/menus", { headers: { Authorization: `Bearer ${token}` } });
      setRows(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  function onNew() { setEditing(null); setForm({ title: "" }); setOpen(true); }
  function onEdit(r) { setEditing(r); setForm({ title: r.title }); setOpen(true); }
  async function onDelete(r) {
    if (!confirm(`¿Eliminar menú ${r.title}?`)) return;
    await API.delete(`/menus/${r.id}`, { headers: { Authorization: `Bearer ${token}` } });
    fetchData();
  }
  async function onSubmit(e) {
    e.preventDefault();
    const headers = { Authorization: `Bearer ${token}` };
    if (editing) await API.put(`/menus/${editing.id}`, form, { headers });
    else await API.post("/menus", form, { headers });
    setOpen(false);
    fetchData();
  }

  const columns = [
    { key: "id", header: "ID" },
    { key: "title", header: "Título" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Menús</h2>
        <button onClick={onNew} className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800">Nuevo</button>
      </div>
      {loading ? <p>Cargando...</p> : <DataTable columns={columns} data={rows} onEdit={onEdit} onDelete={onDelete} />}

      <Modal open={open} title={editing ? "Editar Menú" : "Nuevo Menú"} onClose={() => setOpen(false)}>
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Título</label>
            <input className="w-full border rounded p-2" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} required />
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
