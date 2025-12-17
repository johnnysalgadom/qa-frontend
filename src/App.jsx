import AdminRoutes from "./features/admin/Index.jsx";
import ReportRoutes from "./reports/Index.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import Reports from "./pages/Reports";
import ResetPassword from "./pages/ResetPassword.jsx";
import Settings from "./pages/Settings";
import Validate from "./pages/Validate";
import Unauthorized from "./pages/Unauthorized";
import Upgrade from "./pages/Upgrade";
import ValidateCode from "./pages/ValidateCode.jsx";


function App() {

  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Layout principal, rutas protegidas */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<ProtectedRoute> <Dashboard />  </ProtectedRoute> } />
          <Route path="/validate" element={<ProtectedRoute> <Validate />  </ProtectedRoute> } />
          <Route path="/reports" element={<ProtectedRoute> <Reports />  </ProtectedRoute> } />
          <Route path="/profile" element={<ProtectedRoute> <Profile />  </ProtectedRoute> } />
          <Route path="/settings" element={<ProtectedRoute> <Settings />  </ProtectedRoute> } />
          <Route path="/upgrade" element={<ProtectedRoute> <Upgrade />  </ProtectedRoute> } />
          <Route path="/validate-code" element={<ProtectedRoute> <ValidateCode />  </ProtectedRoute> } />

          <Route path="/admin/*" element={<ProtectedRoute> <AdminRoutes />  </ProtectedRoute> } />
          <Route path="/reports/*" element={<ProtectedRoute> <ReportRoutes />  </ProtectedRoute> } />

          <Route path="/unauthorized" element={<ProtectedRoute> <Unauthorized /> </ProtectedRoute> } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

