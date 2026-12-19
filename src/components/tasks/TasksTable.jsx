import { Link } from "react-router-dom";
import { FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import Avatar from "./Avatar";
import confirmDeleteTask from "../../utils/confirmDeleteTask";
import useRoleBase from "../../hooks/useRoleBase";
import { focusRing } from "../../styles/ui";
import { formatDate, isOverdue, priorityStyles } from "../../data/tasks";

const statusStyles = {
  "To Do": "bg-gray-100 text-gray-600",
  "In Progress":
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Review: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

const iconBase = `flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${focusRing}`;
const iconButton = `${iconBase} border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200`;
const iconDanger = `${iconBase} border-red-200 bg-red-50 text-red-600 hover:bg-red-100 active:bg-red-200 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 dark:active:bg-red-500/30`;

const TaskActions = ({ task, canManage, onEdit, onDelete }) => {
  const base = useRoleBase();

  const handleDelete = async () => {
    if (await confirmDeleteTask(task)) onDelete(task.id);
  };

  return (
    <div className="flex gap-2">
      <Link
        to={`${base}/tasks/${task.code}`}
        aria-label={`View ${task.title}`}
        className={iconButton}
      >
        <FiEye />
      </Link>
      {canManage && (
        <>
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className={iconButton}
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label={`Delete ${task.title}`}
            className={iconDanger}
          >
            <FiTrash2 />
          </button>
        </>
      )}
    </div>
  );
};

const overdueText = (task, normal) =>
  isOverdue(task) ? "font-medium text-red-600 dark:text-red-400" : normal;

const TasksTable = ({ tasks, canManage = true, onEdit, onDelete }) => {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-gray-200 bg-base-100 shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs uppercase text-gray-500">
              <th className="px-5 py-4 font-medium">Task</th>
              <th className="px-5 py-4 font-medium">Project</th>
              <th className="px-5 py-4 font-medium">Assignee</th>
              <th className="px-5 py-4 font-medium">Priority</th>
              <th className="px-5 py-4 font-medium">Due Date</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((task) => (
              <tr
                key={task.id}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="whitespace-nowrap px-5 py-4">
                  <span className="font-mono text-gray-400">{task.code}</span>{" "}
                  <span className="font-medium text-gray-900">
                    {task.title}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-gray-900">
                  {task.project}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Avatar name={task.assignee} />
                    <span className="font-semibold text-gray-900">
                      {task.assignee}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                </td>
                <td
                  className={`whitespace-nowrap px-5 py-4 ${overdueText(task, "text-gray-700")}`}
                >
                  {formatDate(task.dueDate)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
                  >
                    {task.status}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <TaskActions
                    task={task}
                    canManage={canManage}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {tasks.map((task) => (
          <article
            key={task.id}
            className="rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 wrap-break-word">
                <span className="font-mono text-sm text-gray-400">
                  {task.code}
                </span>{" "}
                <span className="font-semibold text-gray-900">
                  {task.title}
                </span>
              </p>
              <span
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
              >
                {task.status}
              </span>
            </div>

            <p className="mt-1 text-sm text-gray-500">{task.project}</p>

            <div className="mt-3 flex items-center gap-2">
              <Avatar name={task.assignee} />
              <span className="min-w-0 wrap-break-word text-sm font-semibold text-gray-900">
                {task.assignee}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                >
                  {task.priority}
                </span>
                <span
                  className={`text-sm ${overdueText(task, "text-gray-600")}`}
                >
                  {formatDate(task.dueDate)}
                </span>
              </div>
              <TaskActions
                task={task}
                canManage={canManage}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
          </article>
        ))}
      </div>
    </>
  );
};

export default TasksTable;
