import { NavLink, Outlet } from "react-router-dom";
import { FiBell, FiLock, FiUser } from "react-icons/fi";
import useRoleBase from "../../hooks/useRoleBase";
import { useAuth } from "../../context/AuthContext";
import { focusRing } from "../../styles/ui";

const sections = [
  {
    to: "profile",
    label: "Profile",
    description: "Your name, photo, and contact details",
    icon: FiUser,
  },
  {
    to: "notifications",
    label: "Notifications",
    description: "Choose which alerts you get",
    icon: FiBell,
  },
  {
    to: "security",
    label: "Security",
    description: "Password and sign-in",
    icon: FiLock,
  },
];

function SettingsLayout() {
  const base = useRoleBase();
  const { isAuthenticated } = useAuth();

  return (
    <div className="grid min-w-0 content-start gap-4 md:grid-cols-[15rem_minmax(0,1fr)]">
      <nav
        aria-label="Settings"
        className="flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-base-100 p-2 md:flex-col md:self-start"
      >
        {sections.map(({ to, label, description, icon: Icon }) => (
          <NavLink
            key={to}
            to={`${base}/settings/${to}`}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${focusRing} ${
                isActive
                  ? "bg-brand-soft text-brand-fg"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <Icon className="shrink-0 text-lg" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block">{label}</span>
              <span className="hidden text-xs font-normal text-gray-500 md:block">
                {description}
              </span>
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="min-w-0">
        {!isAuthenticated && <p role="status" className="mb-4 rounded-lg border border-brand-border bg-brand-soft p-3 text-sm">Preview mode. <NavLink to="/login" className="font-semibold underline">Log in</NavLink> to save your profile, photo and settings.</p>}
        <Outlet />
      </div>
    </div>
  );
}

export default SettingsLayout;
