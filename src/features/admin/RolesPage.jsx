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
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    is_default: 0,
  });

  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/roles", {
        headers: { Authorization: `Bearer ${token}` },
      });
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
    setErrorMsg("");
    setForm({ name: "", description: "", is_default: 0 });
    setOpen(true);
  }

  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");
    setForm({
      name: r.name,
      description: r.description || "",
      is_default: r.is_default || 0,
    });
    setOpen(true);
  }

  async function onDelete(r) {
    if (!confirm(`Delete role ${r.name}?`)) return;

    await API.delete(`/roles/${r.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchData();
  }

  async function onRecovery(r) {
    if (!confirm(`Recover role ${r.name}?`)) return;

    await API.post(`/roles/role-recovery/${r.id}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchData();
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.name.trim()) {
      setErrorMsg("The name is mandatory.");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    const payload = {
      ...form,
      is_default: form.is_default ? 1 : 0,
    };

    try {
      if (editing) {
        await API.put(`/roles/${editing.id}`, payload, { headers });
      } else {
        await API.post("/roles", payload, { headers });
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Unexpected error");
    }
  }

  const columns = [
    { key: "name", header: "Name" },
    { key: "description", header: "Description" },
    {
      key: "is_default",
      header: "Default",
      render: (row) =>
        row.is_default === 1 ? (
          <span className="text-green-600 text-lg font-bold">✔</span>
        ) : (
          ""
        ),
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

  return (
    <div className="space-y-4">

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Roles</h2>
        <button
          onClick={onNew}
          className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800"
        >
          Add role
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

      <Modal
        open={open}
        title={editing ? "Edit Role" : "New Role"}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          
          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              className="w-full border rounded p-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <input
              className="w-full border rounded p-2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {/* NEW: Checkbox is_default */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.is_default === 1}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_default: e.target.checked ? 1 : 0,
                })
              }
            />
            <label className="text-sm font-medium">Is default role?</label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 border rounded"
            >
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
