import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import { Mail, Building2, User, MessageSquare } from "lucide-react";

export default function ContactSalesPage() {
  const { token, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  // ================================
  // Fetch Contact Sales Data
  // ================================
  async function loadData() {
    try {
      const res = await API.get("/contact-sales", {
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
    loadData();
  }, []);

  // ================================
  // View details
  // ================================
  const openModal = (row) => {
    setSelected(row);
    setOpen(true);
  };

  // ================================
  // DataTable Columns
  // ================================
  const columns = [
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    { key: "company", header: "Company" },
    { key: "plan", header: "Plan" },
    {
      key: "created_at",
      header: "Date",
      render: (row) =>
        new Date(row.created_at).toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
    },
    {
      key: "view",
      header: "View",
      render: (row) => (
        <button
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          onClick={() => openModal(row)}
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">

      <h2 className="text-2xl font-bold text-blue-800">Sales Requests</h2>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <DataTable columns={columns} data={rows} showActions={false} />
      )}

      {/* ============== MODAL ============== */}
      <Modal open={open} title="Sales Inquiry Detail" onClose={() => setOpen(false)}>
        {selected && (
          <div className="space-y-4 p-2">

            <div className="flex items-center gap-2">
              <User className="text-blue-700" />
              <span className="font-semibold">{selected.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <Mail className="text-blue-700" />
              <span>{selected.email}</span>
            </div>

            <div className="flex items-center gap-2">
              <Building2 className="text-blue-700" />
              <span>{selected.company || "—"}</span>
            </div>

            <div className="flex items-center gap-2">
              <MessageSquare className="text-blue-700" />
              <span className="font-bold">Plan: </span>
              <span>{selected.plan || "—"}</span>
            </div>

            <div className="bg-gray-100 p-3 rounded border">
              <p className="text-sm text-gray-700 whitespace-pre-line">
                {selected.message}
              </p>
            </div>

            <div className="text-sm text-gray-500">
              Sent on:{" "}
              {new Date(selected.created_at).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>

          </div>
        )}
      </Modal>
    </div>
  );
}
