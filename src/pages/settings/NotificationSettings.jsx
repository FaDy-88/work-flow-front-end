import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const options = [
  {
    key: "taskAlerts",
    title: "Task assigned to me",
    description: "When someone assigns you a task.",
  },
  {
    key: "deadlineAlerts",
    title: "Deadline reminders",
    description: "Before one of your tasks is due.",
  },
  {
    key: "leaveAlerts",
    title: "Leave decisions",
    description: "When your leave request is approved or rejected.",
  },
];

const defaults = { taskAlerts: true, deadlineAlerts: true, leaveAlerts: true };

function NotificationSettings() {
  const { user, updateUser, loading } = useAuth();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const prefs = { ...defaults, ...user.prefs };

  const toggle = async (key) => {
    if (loading) return;
    setSaved(false);
    setError("");
    const result = await updateUser({ prefs: { ...prefs, [key]: !prefs[key] } });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaved(true);
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-base-100 p-5 shadow-sm sm:p-6">
      <p className="text-sm text-gray-500">Changes are saved automatically.</p>

      <ul className="mt-4 divide-y divide-gray-100">
        {options.map(({ key, title, description }) => (
          <li key={key}>
            <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
              <span>
                <span className="block text-sm font-semibold text-gray-900">
                  {title}
                </span>
                <span className="block text-sm text-gray-500">
                  {description}
                </span>
              </span>
              <input
                type="checkbox"
                disabled={loading}
                role="switch"
                checked={prefs[key]}
                onChange={() => toggle(key)}
                className="toggle toggle-sm shrink-0 text-brand-fg"
              />
            </label>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      <p
        role="status"
        className="mt-3 h-5 text-sm font-medium text-green-600 dark:text-green-400"
      >
        {saved ? "Saved." : ""}
      </p>
    </section>
  );
}

export default NotificationSettings;
