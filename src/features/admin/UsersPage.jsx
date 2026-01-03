import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";

export default function UsersPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    email: "",
    name: "",
    plan: "basic",
    role_id: "",
    client_id: "",
    password: "",
  });

  // --------------------------------------------------------------
  // Load Data
  // --------------------------------------------------------------
  async function fetchData() {
    setLoading(true);
    try {
      const [uRes, rRes, cRes] = await Promise.all([
        API.get("/users", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/roles", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/clients", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      setRows(uRes.data);
      setRoles(rRes.data);
      setClients(cRes.data);

    } catch (e) {
      if (e.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  // --------------------------------------------------------------
  // CRUD Operations
  // --------------------------------------------------------------
  function onNew() {
    setEditing(null);
    setErrorMsg("");
    setForm({
      email: "",
      name: "",
      plan: "basic",
      role_id: "",
      client_id: "",
      password: "",
    });
    setOpen(true);
  }

  function onEdit(r) {
    setEditing(r);
    setErrorMsg("");
    setForm({
      email: r.email,
      name: r.name || "",
      plan: r.plan || "basic",
      role_id: r.role?.id || "",
      client_id: r.client?.id || "",
      password: "",
    });
    setOpen(true);
  }

  async function onDelete(r) {
    if (!confirm(`Delete user ${r.email}?`)) return;

    try {
      await API.delete(`/users/${r.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } catch (err) {
      alert("Error deleting user");
    }
  }

  async function onRecovery(r) {
    if (!confirm(`Recover user ${r.email}?`)) return;

    try {
      await API.post(
        `/users/user-recovery/${r.id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (err) {
      alert("Error recovering user");
    }
  }

  // --------------------------------------------------------------
  // Validation
  // --------------------------------------------------------------
  function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // --------------------------------------------------------------
  // Form Submit
  // --------------------------------------------------------------
  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!validateEmail(form.email)) {
      setErrorMsg("The email does not have a valid format.");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const payload = {
      ...form,
      role_id: form.role_id || null,
      client_id: form.client_id || null,
    };

    try {
      if (editing) {
        await API.put(`/users/${editing.id}`, payload, { headers });
      } else {
        await API.post("/users", payload, { headers });
      }

      setOpen(false);
      fetchData();

    } catch (err) {
      if (err.response?.data?.detail) {
        setErrorMsg(err.response.data.detail);
      } else {
        setErrorMsg("Unexpected error.");
      }
    }
  }

  // --------------------------------------------------------------
  // Table Columns
  // --------------------------------------------------------------
  const columns = [
    { key: "email", header: "Email" },
    { key: "name", header: "Name" },
    { key: "plan", header: "Plan" },

    {
      key: "role",
      header: "Role",
      render: (row) => row.role?.name || "(none)",
    },

    {
      key: "client",
      header: "Client",
      render: (row) => row.client?.name || "(none)",
    },

    {
      key: "created_at",
      header: "Created At",
      render: (row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleString()
          : "-",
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

  // --------------------------------------------------------------
  // Render Page
  // --------------------------------------------------------------
  return (
    <div className="space-y-4">

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Users</h2>
        <button
          onClick={onNew}
          className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-800"
        >
          Add user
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

      {/* ----------------------------------------------------------
          Modal (Create / Edit)
      ----------------------------------------------------------- */}
      <Modal
        open={open}
        title={editing ? "Edit User" : "New User"}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={onSubmit} className="space-y-3">

          {errorMsg && (
            <div className="bg-red-100 text-red-700 p-2 rounded border border-red-300 text-sm">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              className="w-full border rounded p-2"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              className="w-full border rounded p-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Plan</label>
            <select
              className="w-full border rounded p-2"
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
            >
              <option value="basic">basic</option>
              <option value="premium">premium</option>
              <option value="enterprise">enterprise</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium">Role</label>
              <select
                className="w-full border rounded p-2"
                value={form.role_id}
                onChange={(e) =>
                  setForm({ ...form, role_id: e.target.value })
                }
              >
                <option value="">Choose a role</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Client</label>
              <select
                className="w-full border rounded p-2"
                value={form.client_id}
                onChange={(e) =>
                  setForm({ ...form, client_id: e.target.value })
                }
              >
                <option value="">Choose a client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!editing && (
            <div>
              <label className="block text-sm font-medium">Password</label>
              <input
                type="password"
                className="w-full border rounded p-2"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            </div>
          )}

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded border"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
            >
              {editing ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
