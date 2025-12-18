import React, { useState } from "react";
import * as Icons from "lucide-react";
import { Outlet, Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logoMetis from "../../assets/images/metis_logo_250.png";
import { useMenu } from "../hooks/useMenu";
import API from "../services/api";

function getIcon(name) {
  if (!name) return <Icons.Square className="w-4 h-4" />;
  const IconComponent = Icons[name.charAt(0).toUpperCase() + name.slice(1)];
  return IconComponent ? (
    <IconComponent className="w-4 h-4" />
  ) : (
    <Icons.Square className="w-4 h-4" />
  );
}

export default function DashboardLayout() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const menus = useMenu();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!token) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (e) {
      console.warn("Backend logout failed (continuing):", e);
    } finally {
      logout(); // limpia contexto + axios
      navigate("/", { replace: true });
    }
  };

  function renderMenuTree(nodes, level = 0) {
    return (
      <ul className={`${level > 0 ? "ml-4" : ""} space-y-1`}>
        {nodes.map((item) => (
          <li key={item.id}>
            <Link
              to={item.route || "#"}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2 py-2 px-3 rounded hover:bg-blue-700 transition"
            >
              {getIcon(item.icon)}
              <span className="text-sm">{item.title}</span>
            </Link>

            {item.children?.length > 0 && (
              <div className="mt-1">
                {renderMenuTree(item.children, level + 1)}
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* ===================== OVERLAY (MOBILE) ===================== */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ===================== SIDEBAR ===================== */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-blue-800 text-white flex flex-col
          transform transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:flex
        `}
      >
        {/* LOGO */}
        <div className="p-4 flex justify-center border-b border-blue-700">
          <img
            src={logoMetis}
            alt="Metis QA Engine"
            className="w-32"
          />
        </div>

        {/* MENU */}
        <nav className="flex-1 p-4 overflow-y-auto">
          {renderMenuTree(menus)}
        </nav>

        {/* FOOTER */}
        <div className="p-4 border-t border-blue-700 text-xs text-blue-100 text-center">
          Operated by{" "}
          <a
            href="https://southtechsoftware.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            SouthTech Software Solutions LLC
          </a>
        </div>
      </aside>

      {/* ===================== MAIN ===================== */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* HEADER */}
        <header className="bg-white shadow-sm px-4 md:px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* ☰ BUTTON MOBILE */}
            <button
              className="md:hidden text-blue-700"
              onClick={() => setSidebarOpen(true)}
            >
              <Icons.Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-gray-500">Welcome</p>
              <p className="text-base md:text-lg font-semibold text-gray-800">
                {user?.email || "User"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium"
          >
            <Icons.LogOut size={16} />
            Logout
          </button>
        </header>

        {/* CONTENT */}
        <section className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
