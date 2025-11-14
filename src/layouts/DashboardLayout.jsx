// src/layouts/DashboardLayout.jsx
import React from "react";
import * as Icons from "lucide-react";
import { Outlet, Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logoMetis from "../../assets/images/metis_logo_250.png";
import { useMenu } from "../hooks/useMenu";

function getIcon(name) {
  if (!name) return <Icons.Square className="w-4 h-4" />; // icono fallback

  const IconComponent = Icons[name.charAt(0).toUpperCase() + name.slice(1)];
  return IconComponent ? <IconComponent className="w-4 h-4 inline-block mr-2" /> : <Icons.Square className="w-4 h-4" />;
}


export default function DashboardLayout() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const menus = useMenu();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (!token) return <Navigate to="/login" replace />;

  function renderMenuTree(nodes, level = 0) {
    return (
      <ul className={`${level > 0 ? "ml-4" : ""} space-y-1`}>
        {nodes.map((item) => (
          <li key={item.id}>
            <Link
              to={item.route || "#"}
              className="block py-2 px-3 rounded hover:bg-blue-700 transition"
            >
              <span className="flex items-center gap-2">
                {getIcon(item.icon)}
                {item.title}
              </span>
            </Link>

            {item.children && item.children.length > 0 && (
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
    <div className="flex min-h-screen w-screen bg-gray-100 overflow-hidden">

      {/* Sidebar dinámico */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col">
        <div className="p-6 border-b border-blue-700">
          <img src={logoMetis} alt="Metis QA Engine" className="w-32 mx-auto" />
          <h2 className="text-center mt-2 font-semibold text-lg">Metis QA Engine</h2>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <div className="mt-4 border-t border-blue-700 pt-4">
            {renderMenuTree(menus)}
          </div>
        </nav>

        <div className="p-4 border-t border-blue-700">
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-red-600 rounded hover:bg-red-700 transition"
          >
            Salir
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 flex flex-col w-full h-screen overflow-hidden">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-gray-700 text-sm">Bienvenido 👋 {user?.email || "Usuario"}</span>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto bg-gray-50 w-full h-full p-2 m-0">
          <div className="h-full">
            <Outlet />
          </div>
        </section>
      </main>
    </div>
  );
}