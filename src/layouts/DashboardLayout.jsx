import React from "react";
import * as Icons from "lucide-react";
import { Outlet, Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logoMetis from "../../assets/images/metis_logo_250.png";
import { useMenu } from "../hooks/useMenu";

function getIcon(name) {
  if (!name) return <Icons.Square className="w-4 h-4" />;
  const IconComponent = Icons[name.charAt(0).toUpperCase() + name.slice(1)];
  return IconComponent ? (
    <IconComponent className="w-4 h-4 inline-block mr-2" />
  ) : (
    <Icons.Square className="w-4 h-4" />
  );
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
    <div className="flex min-h-screen w-full bg-gray-100 overflow-hidden">

      {/* ===================== SIDEBAR ===================== */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col">
        <div className="p-3">
          <img
            src={logoMetis}
            alt="Metis QA Engine"
            className="w-32 mx-auto"
          />
        </div>

        {/* MENU */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="mt-4 border-t border-blue-700 pt-4">
            {renderMenuTree(menus)}
          </div>
        </nav>

        {/* FOOTER SIDEBAR */}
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
      <main className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* HEADER */}
        <header className="bg-white shadow-sm px-6 py-3 flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">Welcome</p>
            <p className="text-lg font-semibold text-gray-800">
              {user?.email || "User"}
            </p>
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
        <section className="flex-1 overflow-y-auto bg-gray-50 p-4">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
