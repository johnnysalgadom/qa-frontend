import React from "react";

export default function DataTable({ columns = [], data = [], onEdit, onDelete, onRecovery }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-2 text-left font-semibold">
                {c.header}
              </th>
            ))}
            {(onEdit || onDelete || onRecovery) && (
              <th className="px-3 py-2 text-left font-semibold">Actions</th>
            )}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="px-3 py-6 text-center text-gray-500">
                No records
              </td>
            </tr>
          )}

          {data.map((row) => (
            <tr
              key={row.id}
              className={`border-t ${row.status === 0 ? "bg-gray-200 text-gray-500" : "hover:bg-gray-50"}`}
            >
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-2">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}

              {(onEdit || onDelete || onRecovery) && (
                <td className="px-3 py-2 space-x-2">

                  {onEdit && (
                    <button
                      onClick={() => onEdit(row)}
                      className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                    >
                      Edit
                    </button>
                  )}

                  {onDelete && row.status === 1 && (
                    <button
                      onClick={() => onDelete(row)}
                      className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                    >
                      Delete
                    </button>
                  )}

                  {onRecovery && row.status === 0 && (
                    <button
                      onClick={() => onRecovery(row)}
                      className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                    >
                      Recovery
                    </button>
                  )}

                </td>
              )}

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
