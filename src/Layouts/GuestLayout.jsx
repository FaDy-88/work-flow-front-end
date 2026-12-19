import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { REQUIRE_LOGIN } from "../config/auth";
import { useAuth } from "../context/AuthContext";
import { btnOutline, btnPrimary } from "../styles/ui";
import { homePath, roleBase } from "../utils/paths";

function AlreadySignedIn({ user, onLogout }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-base-200 p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-base-100 p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">
          You’re already signed in
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          You’re signed in as{" "}
          <strong className="text-gray-900">{user.name}</strong> ({user.role}).
          Log out first to use a different account or create a new one.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to={homePath(user.role)}
            className={`${btnPrimary} px-4 py-2.5`}
          >
            Go to my dashboard
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className={`${btnOutline} px-4 py-2.5`}
          >
            Log out
          </button>
        </div>
      </div>
    </main>
  );
}

function GuestLayout() {
  const { user, justAuthenticated, logout } = useAuth();
  const location = useLocation();

  if (!REQUIRE_LOGIN) {
    return justAuthenticated ? (
      <Navigate to={homePath(user.role)} replace />
    ) : (
      <Outlet />
    );
  }

  if (!user) return <Outlet />;

  if (justAuthenticated) {
    const from = location.state?.from?.pathname;
    const target = from?.startsWith(roleBase[user.role])
      ? from
      : homePath(user.role);
    return <Navigate to={target} replace />;
  }

  return <AlreadySignedIn user={user} onLogout={logout} />;
}

export default GuestLayout;
