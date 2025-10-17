import React from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Dashboard() {
  const { user, token, logout } = useAuth();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">Bienvenido a Metis QA Engine</h2>
      <p className="text-gray-600">
        <strong>Metis QA Engine</strong> es un motor de validación automatizada que analiza, evalúa y asegura la calidad de tus scripts.
        Su arquitectura modular permite integrar validaciones personalizadas, reglas de negocio y estándares corporativos, garantizando precisión, cumplimiento y trazabilidad en cada revisión.
      </p>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-blue-700 mb-2">📂 <Link to="/validate">Validaciones</Link></h3>
          <p className="text-sm text-gray-600">
            Sube y analiza tus scripts SQL para verificar el cumplimiento de los estándares de calidad.
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-blue-700 mb-2">📊 <Link to="/reports">Reportes</Link></h3>
          <p className="text-sm text-gray-600">
            Consulta el historial de validaciones y genera reportes detallados por cliente o usuario.
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-blue-700 mb-2">⚙️ <Link to="/settings">Configuración</Link></h3>
          <p className="text-sm text-gray-600">
            Administra los clientes, usuarios y parámetros de QA de tu organización.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
