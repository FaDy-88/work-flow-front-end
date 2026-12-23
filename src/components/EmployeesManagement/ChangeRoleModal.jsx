import { useState } from "react";
import { FiX } from "react-icons/fi";

const ROLE_OPTIONS = [
  {
    value: "Admin",
    title: "Admin",
    description: "Full access, including employees, roles, and settings.",
  },
  {
    value: "Manager",
    title: "Manager",
    description:
      "Manages projects, tasks, and leave requests. Views employees.",
  },
  {
    value: "Employee",
    title: "Employee",
    description: "Works on assigned tasks and requests leave.",
  },
];

const ChangeRoleModal = ({ employee, onClose, onSaveRole }) => {
  const [selectedRole, setSelectedRole] = useState(
    employee?.role || "Employee",
  );

  if (!employee) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveRole(employee.id, selectedRole);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-base-100 p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Change role
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {employee.name} · {employee.jobTitle} · currently{" "}
              <span className="font-semibold text-gray-700">
                {employee.role}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {ROLE_OPTIONS.map((opt) => {
            const active = selectedRole === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  active
                    ? "border-brand bg-brand-soft"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={opt.value}
                  checked={active}
                  onChange={() => setSelectedRole(opt.value)}
                  className="mt-1 h-4 w-4 cursor-pointer accent-indigo-600"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {opt.title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {opt.description}
                  </p>
                </div>
              </label>
            );
          })}

          <p className="rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs text-gray-600">
            The user will see a different sidebar and different permissions.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
            >
              Save role
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangeRoleModal;
