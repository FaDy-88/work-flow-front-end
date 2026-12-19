import { Link } from "react-router-dom";
import { FiAlertTriangle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { btnPrimary } from "../styles/ui";
import { homePath } from "../utils/paths";

const NotFound = ({ embedded = false }) => {
  const { user } = useAuth();

  return (
    <div
      className={`flex items-center justify-center px-4 ${
        embedded ? "min-h-[60vh]" : "min-h-screen bg-base-200"
      }`}
    >
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-base-100 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
          <FiAlertTriangle className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand-fg">
          404 Error
        </p>
        <h1 className="mt-1 text-xl font-bold text-gray-900">Page not found</h1>
        <p className="mt-2 text-sm text-gray-500">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>
        <Link
          to={user ? homePath(user.role) : "/login"}
          className={`${btnPrimary} mt-6 px-4 py-2.5`}
        >
          {user ? "Back to dashboard" : "Go to log in"}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
