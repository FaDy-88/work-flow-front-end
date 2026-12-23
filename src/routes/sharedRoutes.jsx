import { Navigate, Route } from "react-router-dom";
import ProjectsList from "../pages/ProjectsList";
import ProjectDetails from "../pages/ProjectDetails";
import TasksList from "../pages/TasksList";
import TaskDetails from "../pages/TaskDetails";
import TaskBoard from "../pages/TaskBoard";
import Calendar from "../pages/Calendar";
import Reports from "../pages/Reports";
import Team from "../pages/Team";
import SettingsLayout from "../pages/settings/SettingsLayout";
import ProfileSettings from "../pages/settings/ProfileSettings";
import NotificationSettings from "../pages/settings/NotificationSettings";
import SecuritySettings from "../pages/settings/SecuritySettings";
import {
  AnnouncementsRoute,
  EmployeesRoute,
  LeaveRequestsRoute,
  ProfileRedirect,
} from "./routeElements";

export const employeesRoutes = (
  <Route path="employees" element={<EmployeesRoute />} />
);

export const workRoutes = (
  <>
    <Route path="projects" element={<ProjectsList />} />
    <Route path="projects/:projectId" element={<ProjectDetails />} />
    <Route path="tasks" element={<TasksList />} />
    <Route path="tasks/:taskId" element={<TaskDetails />} />
    <Route path="board" element={<TaskBoard />} />
    <Route path="leave-requests" element={<LeaveRequestsRoute />} />
    <Route path="announcements" element={<AnnouncementsRoute />} />
    <Route path="calendar" element={<Calendar />} />
    <Route path="team" element={<Team />} />
    <Route path="reports" element={<Reports />} />
    <Route path="settings" element={<SettingsLayout />}>
      <Route index element={<Navigate to="profile" replace />} />
      <Route path="profile" element={<ProfileSettings />} />
      <Route path="notifications" element={<NotificationSettings />} />
      <Route path="security" element={<SecuritySettings />} />
    </Route>
    <Route path="profile" element={<ProfileRedirect />} />
  </>
);
