import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function MenusPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    title: "",
    icon: "",
    route: "",
    order_number: 1,
    parent_id: "",
  });

  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/menus", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setRows(res.data);
      setMenus(res.data);

    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  function onNew() {
    setEditing(null);
    setErrorMsg("");
    setForm({
      title: "",
      icon: "",
      route: "",
      order_number: 1,
      parent_id: 0
    });
    setOpen(true);
  }

  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");
    setForm({
      title: r.title,
      icon: r.icon || "",
      route: r.route || "",
      order_number: r.order_number || 1,
      parent_id: r.parent_id || 0,
    });
    setOpen(true);
  }

  async function onDelete(r) {
    if (!confirm(`Delete option ${r.title}?`)) return;

    await API.delete(`/menus/${r.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchData();
  }

  async function onRecovery(r) {
    if (!confirm(`Recover option ${r.title}?`)) return;

    await API.post(`/menus/menu-recovery/${r.id}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchData();
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.title.trim()) {
      setErrorMsg("Title is mandatory.");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (editing) {
        await API.put(`/menus/${editing.id}`, form, { headers });
      } else {
        await API.post("/menus", form, { headers });
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Unexpected error");
    }
  }

  const columns = [
    { key: "title", header: "Title" },
    { key: "icon", header: "Icon" },
    { key: "route", header: "Route" },
    { key: "order_number", header: "Order" },
    {
      key: "parent_id",
      header: "Parent",
      render: (row) => menuName(row.parent_id),
    },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        row.status === 1 ? (
          <span className="text-blue-700 font-semibold">● Active</span>
        ) : (
          <span className="text-gray-500 font-semibold">○ Inactive</span>
        ),
    },
  ];

  function menuName(id) {
    const m = menus.find((x) => x.id === id);
    return m ? m.title : "";
  }

  return (
    <div className="space-y-4">

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Menus</h2>
        <button onClick={onNew} className="px-4 py-2 rounded bg-blue-700 text-white">
          Add menu
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          onEdit={onEdit}
          onDelete={onDelete}
          onRecovery={onRecovery}
        />
      )}

      <Modal open={open} title={editing ? "Edit Menu" : "New Menu"} onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={onSubmit}>
          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium">Title</label>
            <input
              className="w-full border rounded p-2"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Icon</label>
            <input
              className="w-full border rounded p-2"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Route</label>
            <input
              className="w-full border rounded p-2"
              value={form.route}
              onChange={(e) => setForm({ ...form, route: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Order</label>
            <input
              type="number"
              className="w-full border rounded p-2"
              value={form.order_number}
              onChange={(e) => setForm({ ...form, order_number: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Parent Menu</label>
            <select
              className="w-full border rounded p-2"
              value={form.parent_id}
              onChange={(e) => setForm({ ...form, parent_id: e.target.value })}
            >
              <option value="0">(none)</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded">
              Cancel
            </button>
            <button className="px-4 py-2 bg-green-600 text-white rounded">
              {editing ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
