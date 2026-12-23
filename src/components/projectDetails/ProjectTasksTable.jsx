import { FiPlus, FiEye, FiTrash2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import useRoleBase from "../../hooks/useRoleBase";
import Avatar from "../tasks/Avatar";

const priorityStyles = {
  Urgent: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  High: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Medium: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Low: "bg-gray-100 text-gray-600",
};

const statusStyles = {
  "To Do": "bg-gray-100 text-gray-600",
  "In Progress":
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Review: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

const formatDate = (isoDate) =>
  new Date(isoDate + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

const iconButton =
  "rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100";

const TaskActions = ({ task, onDelete }) => {
  const base = useRoleBase();
  const handleDelete = () => {
    Swal.fire({
      title: `Delete "${task.title}"?`,
      text: "This task will be removed and you won't be able to undo it.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        onDelete(task.id);
      }
    });
  };

  return (
    <div className="flex gap-2">
      <Link
        to={`${base}/tasks/${task.code}`}
        className={iconButton}
        aria-label="Open task"
      >
        <FiEye />
      </Link>
      <button
        onClick={handleDelete}
        className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 active:bg-red-200 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
        aria-label="Delete task"
      >
        <FiTrash2 />
      </button>
    </div>
  );
};

const ProjectTasksTable = ({ tasks, onAddClick, onDelete }) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-gray-900">Tasks</h3>

        <button
          onClick={onAddClick}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <FiPlus />
          Add task
        </button>
      </div>

      {tasks.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No tasks yet.</p>
      ) : (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase text-gray-500">
                  <th className="px-4 py-3 font-medium">Task</th>
                  <th className="px-4 py-3 font-medium">Assignee</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Due</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="font-mono text-gray-400">
                        {task.code}
                      </span>{" "}
                      <span className="font-medium text-gray-900">
                        {task.title}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <Avatar name={task.assignee} />
                        <span className="font-semibold text-gray-900">
                          {task.assignee}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                      {formatDate(task.dueDate)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <TaskActions task={task} onDelete={onDelete} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-3 md:hidden">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="rounded-xl border border-gray-200 p-4"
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
                    <span className="text-sm text-gray-600">
                      {formatDate(task.dueDate)}
                    </span>
                  </div>

                  <TaskActions task={task} onDelete={onDelete} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectTasksTable;
