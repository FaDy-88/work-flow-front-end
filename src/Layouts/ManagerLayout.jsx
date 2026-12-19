import { Navigate, Route, Routes } from "react-router-dom";
import RoleLayout from "./RoleLayout";
import ManagerDashboard from "../pages/ManagerDashboard";
import NotFound from "../pages/NotFound";
import { employeesRoutes, workRoutes } from "../routes/sharedRoutes";

function ManagerLayout() {
  return (
    <RoleLayout role="Manager">
      <Routes>
        <Route index element={<Navigate to="/manager/dashboard" replace />} />
        <Route path="dashboard" element={<ManagerDashboard />} />
        {employeesRoutes}
        {workRoutes}
        <Route path="*" element={<NotFound embedded />} />
      </Routes>
    </RoleLayout>
  );
}

export default ManagerLayout;
