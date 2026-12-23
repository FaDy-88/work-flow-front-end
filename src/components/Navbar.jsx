import ProfilePhoto from "./ProfilePhoto";
import { useEffect, useState } from "react";
import { Link, matchPath, useLocation } from "react-router-dom";
import { FaRegBell } from "react-icons/fa";
import { FiSearch, FiMenu } from "react-icons/fi";
import logo from "../assets/Logo.jpeg";
import NotificationsPanel from "./NotificationsPanel";
import ThemeToggle from "./ThemeToggle";
import { api } from "../services/api";
import useRoleBase from "../hooks/useRoleBase";
import { focusRing } from "../styles/ui";

const pageTitles = [
  { path: "/:role/dashboard", title: "Dashboard" },
  { path: "/:role/projects", title: "Projects List" },
  { path: "/:role/projects/:projectId", title: "Project Details" },
  { path: "/:role/tasks", title: "Tasks List" },
  { path: "/:role/tasks/:taskId", title: "Task Details" },
  { path: "/:role/board", title: "Tasks Board" },
  { path: "/:role/employees", title: "Employees Management" },
  { path: "/:role/leave-requests", title: "Leave Requests" },
  { path: "/:role/announcements", title: "Announcements" },
  { path: "/:role/calendar", title: "Calendar" },
  { path: "/:role/team", title: "Team" },
  { path: "/:role/reports", title: "Reports" },
  { path: "/:role/settings/profile", title: "Profile" },
  { path: "/:role/settings/notifications", title: "Notifications" },
  { path: "/:role/settings/security", title: "Security" },
];

const navIconBtn = `-m-1.5 flex cursor-pointer items-center justify-center rounded-full p-1.5 transition-colors hover:bg-gray-100 active:bg-gray-200 ${focusRing}`;

function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const base = useRoleBase();
  const currentPage = pageTitles.find(({ path }) => matchPath(path, pathname));

  const [notifications, setNotifications] = useState([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const load = () =>
      api
        .get("/notifications")
        .then((res) =>
          setNotifications(
            res.data.map((n) => ({ ...n, time: new Date(n.createdAt).toLocaleString() })),
          ),
        )
        .catch((err) => console.error(err.message));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [pathname]);

  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    api.patch(`/notifications/${id}/read`, {}).catch((err) => console.error(err.message));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    api.patch("/notifications/read-all", {}).catch((err) => console.error(err.message));
  };

  return (
    <nav className="relative flex h-16 items-center justify-between gap-2 bg-base-100 px-5 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center lg:gap-26">
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={onMenuClick}
          className={`${navIconBtn} -ml-1.5 shrink-0 text-2xl text-gray-800 hover:text-gray-950 lg:hidden`}
        >
          <FiMenu />
        </button>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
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

        <h1 className="min-w-0 flex-1 truncate px-2 text-center text-lg font-bold text-gray-900 sm:absolute sm:left-1/2 sm:max-w-[40%] sm:flex-none sm:-translate-x-1/2 sm:px-0 lg:static lg:mt-0.5 lg:max-w-none lg:translate-x-0 lg:text-left lg:text-xl">
          {currentPage?.title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-5 lg:gap-4">
        <div className="hidden h-8 w-72 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 text-gray-500 transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-border hover:border-gray-300 lg:flex">
          <FiSearch strokeWidth={2} size={14} className="shrink-0" />
          <input
            type="text"
            aria-label="Search"
            placeholder="Search anything..."
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
          />
        </div>

        <ThemeToggle
          className={`${navIconBtn} text-xl text-gray-500 hover:text-gray-900`}
        />

        <button
          type="button"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          aria-haspopup="dialog"
          onClick={() => setIsNotificationsOpen(true)}
          className={`${navIconBtn} relative text-xl text-gray-500 hover:text-gray-900`}
        >
          <FaRegBell />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-base-100"
            />
          )}
        </button>

        <Link
          to={`${base}/settings/profile`}
          aria-label="Profile"
          className={`${navIconBtn} text-3xl text-gray-500 hover:text-gray-900`}
        >
          <ProfilePhoto />
        </Link>
      </div>

      {isNotificationsOpen && (
        <NotificationsPanel
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onClose={() => setIsNotificationsOpen(false)}
        />
      )}
    </nav>
  );
}

export default Navbar;