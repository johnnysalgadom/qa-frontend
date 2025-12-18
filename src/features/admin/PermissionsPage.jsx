import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function PermissionsPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    code: "",
    description: "",
  });

  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/permissions", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const cleaned = res.data.map((m) => ({
        ...m,
      }));

      setRows(cleaned);
      setPermissions(cleaned);

    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function onNew() {
    setEditing(null);
    setErrorMsg("");
    setForm({
      code: "",
      description: "",
    });
    setOpen(true);
  }

  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");

    setForm({
      code: r.code,
      description: r.description,
    });

    setOpen(true);
  }

  async function onDelete(r) {
    if (!confirm(`Delete permission ${r.code}?`)) return;

    await API.delete(`/permissions/${r.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchData();
  }

  async function onRecovery(r) {
    if (!confirm(`Recover permission ${r.code}?`)) return;

    await API.post(`/permissions/permission-recovery/${r.id}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchData();
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    const headers = { Authorization: `Bearer ${token}` };

    const payload = {
      ...form,
    };

    try {
      if (editing) {
        await API.put(`/permissions/${editing.id}`, payload, { headers });
      } else {
        await API.post("/permissions", payload, { headers });
      }
      setOpen(false);
      fetchData();

    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Unexpected error");
    }
  }

  const columns = [
    { key: "code", header: "Code" },
    { key: "description", header: "Description" },
  ];

  return (
    <div className="space-y-4">

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">API permissions</h2>
        <button
          onClick={onNew}
          className="px-4 py-2 rounded bg-blue-700 text-white"
        >
          Add permission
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
        title={editing ? "Edit Permission" : "New Permission"}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          {/* Code */}
          <div>
            <label className="block text-sm font-medium">Code</label>

            {editing ? (
              // EDIT: read-only
              <input
                className="w-full border rounded p-2 bg-gray-100 text-gray-600 cursor-not-allowed"
                value={form.code}
                disabled
                readOnly
              />
            ) : (
              // NEW: editable
              <input
                className="w-full border rounded p-2"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
              />
            )}

            {editing && (
              <p className="text-xs text-gray-500 mt-1">
                Code cannot be changed once created.
              </p>
            )}
          </div>


          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm font-medium">Description</label>
            <input
              className="w-full border rounded p-2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {/* SUBMIT */}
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
