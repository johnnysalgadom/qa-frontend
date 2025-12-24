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
    validation_type: "sql",
    language: "",
    rule_code: "",
    name: "",
    description: "",
    severity: "",
    pattern: "",
    method: "",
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
      validation_type: "sql",
      language: "",
      rule_code: "",
      name: "",
      description: "",
      severity: "",
      pattern: "",
      method: "",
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
      validation_type: r.validation_type,
      language: r.language || "",
      rule_code: r.rule_code,
      name: r.name,
      description: r.description,
      severity: r.severity,
      pattern: r.pattern || "",
      method: r.method || "",
      recommendation: r.recommendation || "",
    });
    setOpen(true);
  }

  // -------------------------
  // Delete Rule
  // -------------------------
  async function onDelete(r) {
    if (!confirm(`Delete rule "${r.rule_code}"?`)) return;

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
    if (!confirm(`Recover rule "${r.rule_code}"?`)) return;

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

    if (!form.validation_type) return setErrorMsg("Validation type is required.");
    if (!form.rule_code.trim()) return setErrorMsg("Rule code is required.");
    if (!form.name.trim()) return setErrorMsg("Name is required.");
    if (!form.description.trim()) return setErrorMsg("Description is required.");
    if (!form.severity) return setErrorMsg("Severity is required.");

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
    { key: "rule_code", header: "Code" },
    { key: "validation_type", header: "Type" },
    { key: "language", header: "Language" },
    { key: "severity", header: "Severity" },
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <span className="text-sm font-medium">{row.name}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        row.status === 1 ? (
          <span className="text-green-700 font-semibold">● Active</span>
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
        <form onSubmit={onSubmit} className="space-y-4">
          {errorMsg && (
            <div className="bg-red-100 text-red-600 p-2 rounded border border-red-300">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* LEFT COLUMN */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium">Validation Type</label>
                <select
                  className="w-full border rounded p-2"
                  value={form.validation_type}
                  onChange={(e) =>
                    setForm({ ...form, validation_type: e.target.value })
                  }
                >
                  <option value="sql">SQL</option>
                  <option value="code">Code</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium">Language</label>
                <input
                  className="w-full border rounded p-2"
                  value={form.language}
                  onChange={(e) =>
                    setForm({ ...form, language: e.target.value })
                  }
                  placeholder="mysql, postgres, python..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Rule Code</label>
                <input
                  className="w-full border rounded p-2 font-mono"
                  value={form.rule_code}
                  onChange={(e) =>
                    setForm({ ...form, rule_code: e.target.value })
                  }
                  placeholder="SQL-001, PY-SEC-003"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Severity</label>
                <select
                  className="w-full border rounded p-2"
                  value={form.severity}
                  onChange={(e) =>
                    setForm({ ...form, severity: e.target.value })
                  }
                  required
                >
                  <option value="">Select severity</option>
                  <option value="info">Info</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium">Name</label>
                <input
                  className="w-full border rounded p-2"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Description</label>
                <textarea
                  className="w-full border rounded p-2"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Pattern (Regex)</label>
                <textarea
                  className="w-full border rounded p-2 font-mono"
                  value={form.pattern}
                  onChange={(e) =>
                    setForm({ ...form, pattern: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Method</label>
                <input
                  className="w-full border rounded p-2"
                  value={form.method}
                  onChange={(e) =>
                    setForm({ ...form, method: e.target.value })
                  }
                />
              </div>
            </div>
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

          <div className="flex justify-end gap-2 pt-4">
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
