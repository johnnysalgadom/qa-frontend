import React from "react";

function Settings() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">Configuración</h2>
      <p className="text-gray-600">
        Administra los clientes, usuarios y parámetros generales del sistema de QA.
      </p>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <p className="text-gray-500 italic text-sm">
          Módulo en desarrollo. Aquí podrás gestionar roles, permisos y parámetros de validación.
        </p>
      </div>
    </div>
  );
}

export default Settings;
