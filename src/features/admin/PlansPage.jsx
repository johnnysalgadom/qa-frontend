import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function PlansPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    plan: "",
    description: "",
    is_default: 0,
    features: "", // <-- JSON string
  });

  // ===========================
  // Fetch data
  // ===========================
  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/plans", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRows(res.data);
    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  // ===========================
  // Events
  // ===========================
  function onNew() {
    setEditing(null);
    setErrorMsg("");
    setForm({
      plan: "",
      description: "",
      is_default: 0,
      features: "",
    });
    setOpen(true);
  }

  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");

    setForm({
      plan: r.plan,
      description: r.description || "",
      is_default: r.is_default || 0,
      features: r.features
        ? JSON.stringify(r.features, null, 2)
        : "", // Mostrar JSON formateado
    });

    setOpen(true);
  }

  async function onDelete(r) {
    if (!confirm(`Delete plan "${r.plan}"?`)) return;

    try {
      await API.delete(`/plans/${r.plan}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Error deleting plan.");
    }
  }

  async function onRecovery(r) {
    if (!confirm(`Recover plan "${r.plan}"?`)) return;

    try {
      await API.post(`/plans/recovery-plan/${r.plan}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Error recovering plan.");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.plan.trim()) {
      setErrorMsg("The plan name is mandatory.");
      return;
    }

    // ===========================
    // Validate JSON
    // ===========================
    let parsedFeatures = null;

    if (form.features.trim()) {
      try {
        parsedFeatures = JSON.parse(form.features);
      } catch (err) {
        setErrorMsg("Features must be valid JSON.");
        return;
      }
    }

    const headers = { Authorization: `Bearer ${token}` };

    const payload = {
      plan: form.plan,
      description: form.description,
      is_default: form.is_default ? 1 : 0,
      features: parsedFeatures,
    };

    try {
      if (editing) {
        await API.put(`/plans/${editing.plan}`, payload, { headers });
      } else {
        await API.post("/plans", payload, { headers });
      }

      setOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Unexpected error");
    }
  }

  // ===========================
  // Columns DataTable
  // ===========================
  const columns = [
    { key: "plan", header: "Plan" },
    { key: "description", header: "Description" },
    {
      key: "features",
      header: "Features",
      render: (row) =>
        row.features ? (
          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
            {JSON.stringify(row.features).substring(0, 40)}...
          </code>
        ) : (
          <span className="text-gray-400 italic">—</span>
        ),
    },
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
        <h2 className="text-2xl font-bold">Plans</h2>
        <button
          onClick={onNew}
          className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800"
        >
          Add plan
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
        />
      )}

      {/* Modal */}
      <Modal
        open={open}
        title={editing ? "Edit Plan" : "New Plan"}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-3" onSubmit={onSubmit}>

          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          {/* PLAN */}
          <div>
            <label className="block text-sm font-medium">Plan</label>
            <input
              className="w-full border rounded p-2"
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
              maxLength={32}
              disabled={editing != null}
              required
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm font-medium">Description</label>
            <input
              className="w-full border rounded p-2"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          {/* FEATURES JSON */}
          <div>
            <label className="block text-sm font-medium">
              Features (JSON)
            </label>
            <textarea
              className="w-full border rounded p-2 font-mono text-sm h-40"
              value={form.features}
              onChange={(e) =>
                setForm({ ...form, features: e.target.value })
              }
              placeholder='Example: ["queries", "validations", "ai-module"]'
            />
          </div>

          {/* DEFAULT */}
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
            <label className="text-sm font-medium">Is default plan?</label>
          </div>

          {/* BUTTONS */}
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
