// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Validate from "./pages/Validate";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";


function App() {
  const user = { name: "Johnny" }; // ⚡ luego se cargará desde el backend o token

  return (
    <BrowserRouter>
      <Routes>
        {/* Login y Registro */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Layout principal con rutas hijas */}
        <Route element={<DashboardLayout user={user} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/validate" element={<Validate />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
