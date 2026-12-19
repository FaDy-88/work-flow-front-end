import { Navigate, Route, Routes } from "react-router-dom";
import RoleLayout from "./RoleLayout";
import EmployeeDashboard from "../pages/EmployeeDashboard";
import NotFound from "../pages/NotFound";
import { workRoutes } from "../routes/sharedRoutes";

function EmployeeLayout() {
  return (
    <RoleLayout role="Employee">
      <Routes>
        <Route index element={<Navigate to="/employee/dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />
        {workRoutes}
        <Route path="*" element={<NotFound embedded />} />
      </Routes>
    </RoleLayout>
  );
}

export default EmployeeLayout;
