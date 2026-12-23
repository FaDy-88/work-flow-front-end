import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./ui/Loader";

function ProtectedRoute({ children }) {
  const { isAuthenticated, userLoading } = useAuth();
  if (userLoading) {
    return <Loader text="Checking your account..." />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
