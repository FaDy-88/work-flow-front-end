import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homePath } from "../utils/paths";
import MainLayout from "./MainLayout";

function RoleLayout({ role, children }) {
  const { user } = useAuth();

  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />;
  return <MainLayout>{children}</MainLayout>;
}

export default RoleLayout;
