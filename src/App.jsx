import { Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";
import { useAuth } from "./context/AuthContext";
import TasksProvider from "./context/TasksContext";
import LogIn from "./pages/LogIn";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import GuestLayout from "./Layouts/GuestLayout";
import PrivateLayout from "./Layouts/PrivateLayout";
import AdminLayout from "./Layouts/AdminLayout";
import ManagerLayout from "./Layouts/ManagerLayout";
import EmployeeLayout from "./Layouts/EmployeeLayout";
import { homePath, roleBase } from "./utils/paths";

function HomeRedirect() {
  const { user } = useAuth();
  return user ? <Navigate to={homePath(user.role)} replace /> : <Landing />;
}

function SettingsRedirect() {
  const { user } = useAuth();
  return <Navigate to={`${roleBase[user?.role] ?? "/employee"}/settings/profile`} replace />;
}

function App() {
  return (
    <AuthProvider>
      <TasksProvider>
        <Routes>
          <Route element={<GuestLayout />}>
            <Route path="/login" element={<LogIn />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>

          <Route element={<PrivateLayout />}>
            <Route path="/admin/*" element={<AdminLayout />} />
            <Route path="/manager/*" element={<ManagerLayout />} />
            <Route path="/employee/*" element={<EmployeeLayout />} />
          </Route>

          <Route path="/" element={<HomeRedirect />} />
          <Route path="/profile" element={<SettingsRedirect />} />
          <Route path="/settings" element={<SettingsRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TasksProvider>
    </AuthProvider>
  );
}

export default App;
