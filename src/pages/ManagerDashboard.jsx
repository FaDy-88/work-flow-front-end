import Loader from "../components/ui/Loader";
import { useEffect, useState } from "react";
import CreateTaskModal from "../components/tasks/CreateTaskModal";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TasksContext";
import { api } from "../services/api";
import { formatDate, isOverdue } from "../data/tasks";
import { getInitials } from "../utils/initials";
import confirmDeleteTask from "../utils/confirmDeleteTask";
import { Link } from "react-router-dom";
import { FiPlus, FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import CreateProjectModal from "../components/projects/CreateProjectModal";
import {
  focusRing,
  btnPrimary,
  pillBase,
  pillActive,
  pillIdle,
} from "../styles/ui";

const priorityStyles = {
  Urgent: "bg-red-100 dark:text-red-400 dark:bg-red-500/15 dark:text-red-300",
  High: "bg-orange-100 text-amber-700 dark:bg-orange-500/15 dark:text-orange-300",
  Medium:
    "dark:bg-blue-500/15 dark:text-blue-300 dark:bg-blue-500/15 dark:text-blue-300",
  Low: "bg-gray-100 text-gray-600",
};

const statusStyles = {
  "In Progress":
    "dark:bg-orange-500/15 dark:text-orange-300 dark:bg-orange-500/15 dark:text-orange-300",
  Review:
    "dark:bg-blue-500/15 dark:text-blue-300 dark:bg-blue-500/15 dark:text-blue-300",
  "To Do": "bg-gray-100 text-gray-700",
  Completed:
    "dark:bg-green-500/15 dark:text-green-300 dark:bg-green-500/15 dark:text-green-300",
};

const roleStyles = {
  Employee:
    "dark:bg-green-500/15 dark:text-green-300 dark:bg-green-500/15 dark:text-green-300",
  Manager:
    "dark:bg-blue-500/15 dark:text-blue-300 dark:bg-blue-500/15 dark:text-blue-300",
};

const cardClass = "rounded-xl border border-gray-200 bg-base-100 shadow-sm";

const linkClass = `text-sm font-semibold text-brand-fg transition-colors hover:text-brand-fg-hover hover:underline active:text-brand-fg-hover ${focusRing}`;

const iconBtn = `flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${focusRing}`;
const iconView = `${iconBtn} border-gray-200 bg-base-100 text-gray-700 hover:border-gray-300 hover:bg-gray-100 active:bg-gray-200`;
const iconEdit = `${iconBtn} border-brand-border bg-base-100 text-brand-fg hover:border-brand hover:bg-brand-soft active:bg-brand-soft-hover`;
const iconDelete = `${iconBtn} border-red-200 bg-red-50 text-red-500 hover:border-red-300 hover:bg-red-100 active:bg-red-200 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:border-red-400/50 dark:hover:bg-red-500/20 dark:active:bg-red-500/30`;

function Avatar({ name = "?" }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
      {getInitials(name)}
    </span>
  );
}

function PriorityBadge({ value }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[value]}`}
    >
      {value}
    </span>
  );
}

function StatusBadge({ value }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[value]}`}
    >
      {value}
    </span>
  );
}

function TaskActions({ task, onDelete }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Link
        to={`/manager/tasks/${task.code}`}
        aria-label={`View ${task.title}`}
        className={iconView}
      >
        <FiEye size={15} />
      </Link>
      <Link
        to={`/manager/tasks/${task.code}`}
        aria-label={`Edit ${task.title}`}
        className={iconEdit}
      >
        <FiEdit2 size={15} />
      </Link>
      <button
        type="button"
        aria-label={`Delete ${task.title}`}
        className={iconDelete}
        onClick={async () => {
          if (await confirmDeleteTask(task)) onDelete(task.id);
        }}
      >
        <FiTrash2 size={15} />
      </button>
    </div>
  );
}

function ManagerDashboard() {
  const { user } = useAuth();
  const { tasks: allTasks, projects, members, addTask, deleteTask } = useTasks();
  const [filter, setFilter] = useState("all");
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api
      .get("/dashboard/manager")
      .then((res) => setDashboard(res.data))
      .catch((err) => console.error(err.message))
      .finally(() => setLoading(false));
    api
      .get("/leaves?status=Pending")
      .then((res) => setPendingLeaves(res.meta.total))
      .catch((err) => console.error(err.message));
  }, [allTasks, reload]);

  const overdueTasks = allTasks.filter(isOverdue);
  const tasks = (filter === "overdue" ? overdueTasks : [...allTasks].reverse())
    .slice(0, 6)
    .map((t) => ({ ...t, due: t.dueDate ? formatDate(t.dueDate) : "-" }));
  const employees = dashboard?.employees.items ?? [];

  const d = dashboard?.stats ?? {};
  const change = d.completedChangePercent;
  const card = (label, value, note, valueColor = "text-gray-900") => ({
    label,
    value: value ?? "-",
    note,
    valueColor,
    noteColor: "text-gray-500",
  });
  const stats = [
    card("Active Projects", d.activeProjects, `${d.projectsDueThisMonth ?? 0} due this month`),
    card("Open Tasks", d.openTasks, `${d.tasksDueThisWeek ?? 0} due this week`),
    card(
      "Completed This Week",
      d.completedThisWeek,
      change == null ? "No data for last week" : `${change > 0 ? "+" : ""}${change}% vs last week`,
      "text-green-600 dark:text-green-400",
    ),
    card("Overdue", d.overdue, "Needs attention", "text-red-500"),
  ];

  const pillClass = (name) =>
    `${pillBase} ${filter === name ? pillActive : pillIdle}`;

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight text-gray-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("en-GB", { dateStyle: "full" })} · {pendingLeaves} leave requests to review
          </p>
        </div>
        <div>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setIsProjectModalOpen(true)}
            className={`${btnPrimary} px-4 py-2`}
          >
            <FiPlus size={16} strokeWidth={3} />
            New Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, valueColor, note, noteColor }) => (
          <div key={label} className={`${cardClass} px-3 py-3.5 sm:px-4`}>
            <p className="text-[13px] leading-5 text-gray-500">{label}</p>
            <p className={`text-2xl font-bold leading-8 ${valueColor}`}>
              {value}
            </p>
            <p className={`text-sm leading-5 ${noteColor}`}>{note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={`${cardClass} min-w-0 p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-1 text-lg font-bold text-gray-900">Tasks</h2>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={pillClass("all")}
              >
                All {allTasks.length}
              </button>
              <button
                type="button"
                onClick={() => setFilter("overdue")}
                className={pillClass("overdue")}
              >
                Overdue {overdueTasks.length}
              </button>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/manager/tasks" className={linkClass}>
                View all →
              </Link>
              <button type="button" onClick={() => setIsTaskModalOpen(true)} className={`${btnPrimary} px-4 py-2.5`}>
                <FiPlus size={16} strokeWidth={3} />
                Add new task
              </button>
            </div>
          </div>

          <div className="mt-3 hidden overflow-x-auto md:block">
            <table className="w-full min-w-150 text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="pb-2 pr-2 font-semibold">Task</th>
                  <th className="px-2 pb-2 font-semibold">Assignee</th>
                  <th className="px-2 pb-2 text-center font-semibold">
                    Priority
                  </th>
                  <th className="px-2 pb-2 text-center font-semibold">
                    Status
                  </th>
                  <th className="px-2 pb-2 font-semibold">Due</th>
                  <th className="pb-2 pl-2 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-t border-gray-100">
                    <td className="py-2.5 pr-2">
                      <p className="text-[15px] font-semibold leading-tight text-gray-900">
                        {task.title}
                      </p>
                      <p className="font-mono text-xs leading-tight text-gray-500">
                        {task.id} · {task.project}
                      </p>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center gap-2">
                        <Avatar name={task.assignee} />
                        <span className="text-[15px] font-semibold text-gray-900">
                          {task.assignee}
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-2.5 text-center">
                      <PriorityBadge value={task.priority} />
                    </td>
                    <td className="px-2 py-2.5 text-center">
                      <StatusBadge value={task.status} />
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-sm text-gray-500">
                      {task.due}
                    </td>
                    <td className="py-2.5 pl-2">
                      <div className="flex justify-end">
                        <TaskActions task={task} onDelete={deleteTask} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-3 divide-y divide-gray-100 md:hidden">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-3 py-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug text-gray-900">
                    {task.title}
                  </p>
                  <p className="font-mono text-xs text-gray-500">
                    {task.id} · {task.project}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <PriorityBadge value={task.priority} />
                    <StatusBadge value={task.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
                    <Avatar name={task.assignee} />
                    <span className="font-semibold text-gray-900">
                      {task.assignee}
                    </span>
                    <span>· Due {task.due}</span>
                  </div>
                </div>
                <TaskActions task={task} onDelete={deleteTask} />
              </li>
            ))}
          </ul>
        </section>

        <section className={`${cardClass} min-w-0 p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-1 text-lg font-bold text-gray-900">
                Employees
              </h2>
              <span className="rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-sm font-medium text-brand-fg">
                {dashboard?.employees.total ?? 0} total
              </span>
            </div>
            <Link to="/manager/employees" className={`shrink-0 ${linkClass}`}>
              View all →
            </Link>
          </div>

          <div className="mt-3">
            <div className="flex items-center gap-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              <span className="flex-1">Employee</span>
              <span className="hidden w-24 text-center min-[400px]:block">
                Role
              </span>
              <span className="w-8 text-center">View</span>
            </div>

            {employees.map(({ id, name, jobTitle: job, role }) => (
              <div
                key={id}
                className="flex items-center gap-2 border-t border-gray-100 py-2.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Avatar name={name} />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold leading-tight text-gray-900">
                      {name}
                    </p>
                    <p className="truncate text-xs leading-tight text-gray-500">
                      {job}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold min-[400px]:hidden ${roleStyles[role]}`}
                    >
                      {role}
                    </span>
                  </div>
                </div>
                <span className="hidden w-24 text-center min-[400px]:block">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${roleStyles[role]}`}
                  >
                    {role}
                  </span>
                </span>
                <Link
                  to="/manager/employees"
                  aria-label={`View ${name}`}
                  className={iconView}
                >
                  <FiEye size={15} />
                </Link>
              </div>
            ))}

            <p className="mt-3 text-sm text-gray-500">
              View only. Role changes are done by an Admin.
            </p>
          </div>
        </section>
      </div>

      {isProjectModalOpen && (
        <CreateProjectModal
          users={members}
          onClose={() => setIsProjectModalOpen(false)}
          onSave={() => setReload((n) => n + 1)}
        />
      )}

      {isTaskModalOpen && (
        <CreateTaskModal
          projects={projects}
          members={members}
          onClose={() => setIsTaskModalOpen(false)}
          onSave={addTask}
        />
      )}
    </div>
  );
}

export default ManagerDashboard;