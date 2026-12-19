import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useRoleBase from "../hooks/useRoleBase";
import Announcements from "../pages/Announcements";
import LeaveRequests from "../pages/LeaveRequests";
import EmployeesManagement from "../pages/EmployeesManagement";

export function AnnouncementsRoute() {
  const { user } = useAuth();
  return <Announcements currentUser={user} />;
}

export function LeaveRequestsRoute() {
  const { user } = useAuth();
  return <LeaveRequests currentUser={user} />;
}

export function EmployeesRoute() {
  const { user } = useAuth();
  return <EmployeesManagement currentUser={user} />;
}

export function ProfileRedirect() {
  const base = useRoleBase();
  return <Navigate to={`${base}/settings/profile`} replace />;
}
