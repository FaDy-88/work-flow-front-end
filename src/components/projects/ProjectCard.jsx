import { FiTrash2 } from "react-icons/fi";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import useRoleBase from "../../hooks/useRoleBase";
import { getInitials } from "../../utils/initials";

const statusStyles = {
  Active: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  "On Hold":
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

const avatarColors = [
  "bg-indigo-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-violet-500",
];

const Avatar = ({ name }) => {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const color = avatarColors[hash % avatarColors.length];

  return (
    <div
      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-base-100 ${color}`}
    >
      {getInitials(name)}
    </div>
  );
};

const ProjectCard = ({ project, onDelete }) => {
  const { id, name, description, status, manager, progress, dueDate, members } =
    project;
  const navigate = useNavigate();
  const base = useRoleBase();

  const handleDelete = (e) => {
    e.stopPropagation();
    Swal.fire({
      title: `Delete "${name}"?`,
      text: "This project will be removed and you won't be able to undo it.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        onDelete(id);
        Swal.fire({
          title: "Deleted!",
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      }
    });
  };

  return (
    <article
      onClick={() => navigate(`${base}/projects/${id}`)}
      className="flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-sm transition hover:shadow-md sm:p-6"
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <h3 className="min-w-0 wrap-break-word text-lg font-bold text-gray-900">
          {name}
        </h3>
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 text-center text-xs font-semibold sm:px-3 ${
              statusStyles[status] ?? "bg-gray-100 text-gray-700"
            }`}
          >
            {status}
          </span>

          {onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="shrink-0 rounded-full p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 active:bg-red-100 dark:hover:bg-red-500/15 dark:hover:text-red-400"
              aria-label={`Delete ${name}`}
            >
              <FiTrash2 />
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 wrap-break-word text-sm text-gray-500 sm:text-base">
        {description}
      </p>

      <div className="mt-3 flex min-w-0 items-center gap-2">
        <Avatar name={manager} />
        <span className="min-w-0 wrap-break-word text-sm text-gray-500">
          {manager} · Manager
        </span>
      </div>

      <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm text-gray-500">
          <span>{progress}% complete</span>
          <span className="wrap-break-word">Due {dueDate}</span>
        </div>

        <div className="mt-2 flex flex-wrap gap-y-2 pl-2">
          {members.map((member) => (
            <span key={member} className="-ml-2">
              <Avatar name={member} />
            </span>
          ))}
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
