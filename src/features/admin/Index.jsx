import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ClientsPage from "./ClientsPage.jsx";
import UsersPage from "./UsersPage.jsx";
import RolesPage from "./RolesPage.jsx";
import MenusPage from "./MenusPage.jsx";
import RoleMenusPage from "./RolesMenuPage.jsx";
import PlansPage from "./PlansPage.jsx";

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="clients" element={<ClientsPage />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="roles" element={<RolesPage />} />
      <Route path="menus" element={<MenusPage />} />
      <Route path="role-menus" element={<RoleMenusPage />} />
      <Route path="plans" element={<PlansPage />} />
      <Route path="*" element={<Navigate to="/admin/clients" replace />} />
    </Routes>
  );
}
