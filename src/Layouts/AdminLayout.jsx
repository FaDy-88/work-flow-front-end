import { Navigate, Route, Routes } from "react-router-dom";
import RoleLayout from "./RoleLayout";
import AdminDashboard from "../pages/AdminDashboard";
import NotFound from "../pages/NotFound";
import { employeesRoutes, workRoutes } from "../routes/sharedRoutes";

function AdminLayout() {
  return (
    <RoleLayout role="Admin">
      <Routes>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        {employeesRoutes}
        {workRoutes}
        <Route path="*" element={<NotFound embedded />} />
      </Routes>
    </RoleLayout>
  );
}

export default AdminLayout;
