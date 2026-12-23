import { NavLink, useLocation } from "react-router-dom";
import {
  HiOutlineHome,
  HiOutlineFolder,
  HiOutlineCheck,
  HiOutlineCalendar,
  HiOutlineMegaphone,
  HiOutlineCalendarDays,
  HiOutlineUserGroup,
  HiOutlineChartBar,
  HiOutlineUsers,
} from "react-icons/hi2";
import ProfilePhoto from "./ProfilePhoto";
import { FiLogOut } from "react-icons/fi";
import logo from "../assets/Logo.jpeg";
import { useAuth } from "../context/AuthContext";
import useRoleBase from "../hooks/useRoleBase";
import { focusRing } from "../styles/ui";

const reviewerLinks = [
  { label: "Dashboard", icon: HiOutlineHome, to: "dashboard" },
  { label: "Employees", icon: HiOutlineUsers, to: "employees" },
  { label: "Projects", icon: HiOutlineFolder, to: "projects" },
  { label: "Tasks", icon: HiOutlineCheck, to: "tasks" },
  { label: "Leave Requests", icon: HiOutlineCalendar, to: "leave-requests" },
  { label: "Announcements", icon: HiOutlineMegaphone, to: "announcements" },
  { label: "Calendar", icon: HiOutlineCalendarDays, to: "calendar" },
  { label: "Team", icon: HiOutlineUserGroup, to: "team" },
  { label: "Reports", icon: HiOutlineChartBar, to: "reports" },
];

const linksByRole = {
  Admin: reviewerLinks,
  Manager: reviewerLinks,
  Employee: [
    { label: "Dashboard", icon: HiOutlineHome, to: "dashboard" },
    { label: "My Projects", icon: HiOutlineFolder, to: "projects" },
    { label: "My Tasks", icon: HiOutlineCheck, to: "tasks" },
    {
      label: "My Leave Requests",
      icon: HiOutlineCalendar,
      to: "leave-requests",
    },
    { label: "Announcements", icon: HiOutlineMegaphone, to: "announcements" },
    { label: "Calendar", icon: HiOutlineCalendarDays, to: "calendar" },
    { label: "Team", icon: HiOutlineUserGroup, to: "team" },
  ],
};

function Sidebar({ isOpen, onClose }) {
  const { pathname } = useLocation();
  const { user, logout, isAuthenticated, loading } = useAuth();
  const base = useRoleBase();
  const links = linksByRole[user.role] ?? [];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-x-0 bottom-0 top-16 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-40 flex w-56 shrink-0 flex-col bg-base-100 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 lg:shadow-none ${
          isOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 px-6 pb-2 pt-6 lg:hidden">
          <img
            src={logo}
            alt="WorkFlow logo"
            className="h-8 w-auto rounded-md"
          />
          <span className="text-xl font-bold">
            <span className="text-base-content">Work</span>
            <span className="text-brand-fg">Flow</span>
          </span>
        </div>

        <nav className="flex min-h-0 flex-col gap-1 overflow-y-auto px-3 pb-4 pt-2 lg:py-4">
          {links.map(({ label, icon: Icon, to }) => {
            const isBoardPage = to === "tasks" && pathname.includes("/board");

            return (
              <NavLink
                key={label}
                to={`${base}/${to}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive || isBoardPage
                      ? "bg-brand-soft text-nav-active"
                      : "text-nav-idle hover:bg-gray-100"
                  }`
                }
              >
                <Icon className="text-lg" />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto px-3 pb-3">
          <div className="border-t border-gray-200 pt-3">
            <NavLink
              to={`${base}/settings/profile`}
              onClick={onClose}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-100"
            >
              <ProfilePhoto />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold leading-tight text-gray-900">
                  {user.name}
                </p>
                <p className="text-[11px] font-bold leading-tight text-emerald-600 dark:text-emerald-400">
                  {user.role}
                </p>
              </div>
            </NavLink>

            {isAuthenticated && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  onClose();
                  logout();
                }}
                className={`mt-1 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-nav-idle transition-colors hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200 ${focusRing}`}
              >
                <FiLogOut className="text-lg" />
                Log out
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
