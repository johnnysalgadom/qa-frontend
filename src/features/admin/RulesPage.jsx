import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function RulesPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    language: "",
    rule_type: "",
    description: "",
    pattern: "",
    method: "",
    severity: "",
    recommendation: "",
  });

  // -------------------------
  // Load data
  // -------------------------
  async function fetchData() {
    setLoading(true);
    try {
      const res = await API.get("/rules", {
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

  // -------------------------
  // New Rule
  // -------------------------
  function onNew() {
    setEditing(null);
    setErrorMsg("");
    setForm({
      language: "",
      rule_type: "",
      description: "",
      pattern: "",
      method: "",
      severity: "",
      recommendation: "",
    });
    setOpen(true);
  }

  // -------------------------
  // Edit Rule
  // -------------------------
  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");

    setForm({
      language: r.language,
      rule_type: r.rule_type,
      description: r.description,
      pattern: r.pattern || "",
      method: r.method || "",
      severity: r.severity || "",
      recommendation: r.recommendation || "",
    });

    setOpen(true);
  }

  // -------------------------
  // Delete Rule
  // -------------------------
  async function onDelete(r) {
    if (!confirm(`Delete rule "${r.description}"?`)) return;

    try {
      await API.delete(`/rules/${r.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Error deleting rule.");
    }
  }

  // -------------------------
  // Recovery
  // -------------------------
  async function onRecovery(r) {
    if (!confirm(`Recover rule "${r.description}"?`)) return;

    try {
      await API.post(
        `/rules/rule-recovery/${r.id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Error recovering rule.");
    }
  }

  // -------------------------
  // Submit
  // -------------------------
  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.language.trim()) {
      setErrorMsg("Language is required.");
      return;
    }
    if (!form.rule_type.trim()) {
      setErrorMsg("Rule type is required.");
      return;
    }
    if (!form.description.trim()) {
      setErrorMsg("Description is required.");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (editing) {
        await API.put(`/rules/${editing.id}`, form, { headers });
      } else {
        await API.post("/rules", form, { headers });
      }

      setOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Unexpected error");
    }
  }

  // -------------------------
  // Columns
  // -------------------------
  const columns = [
    { key: "language", header: "Language" },
    { key: "rule_type", header: "Type" },
    { key: "severity", header: "Severity" },
    {
      key: "description",
      header: "Description",
      render: (row) => (
        <span className="text-sm">{row.description.substring(0, 60)}...</span>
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

  // -------------------------
  // Render
  // -------------------------
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Rules</h2>
        <button
          onClick={onNew}
          className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800"
        >
          Add rule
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

      {/* --------------------------------- */}
      {/* MODAL */}
      {/* --------------------------------- */}
      <Modal
        open={open}
        title={editing ? "Edit Rule" : "New Rule"}
        onClose={() => setOpen(false)}
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium">Language</label>
            <input
              className="w-full border rounded p-2"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Rule Type</label>
            <input
              className="w-full border rounded p-2"
              value={form.rule_type}
              onChange={(e) => setForm({ ...form, rule_type: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Severity</label>
            <select
              className="w-full border rounded p-2"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="">Select severity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              className="w-full border rounded p-2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Pattern (Regex)</label>
            <textarea
              className="w-full border rounded p-2 font-mono"
              value={form.pattern}
              onChange={(e) => setForm({ ...form, pattern: e.target.value })}
              placeholder="example: SELECT\s+\*"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Method</label>
            <input
              className="w-full border rounded p-2"
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              placeholder="Optional Python validation method"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Recommendation</label>
            <textarea
              className="w-full border rounded p-2"
              value={form.recommendation}
              onChange={(e) =>
                setForm({ ...form, recommendation: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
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
