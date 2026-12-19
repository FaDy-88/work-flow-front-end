export const statuses = [
  { name: "To Do", dot: "bg-gray-400" },
  { name: "In Progress", dot: "bg-orange-600" },
  { name: "Review", dot: "bg-blue-600" },
  { name: "Completed", dot: "bg-green-600" },
];

export const priorities = ["Urgent", "High", "Medium", "Low"];

export const priorityStyles = {
  Urgent:
    "dark:bg-red-500/15 dark:text-red-300 dark:bg-red-500/15 dark:text-red-300",
  High: "dark:bg-orange-500/15 dark:text-orange-300 dark:bg-orange-500/15 dark:text-orange-300",
  Medium:
    "dark:bg-blue-500/15 dark:text-blue-300 dark:bg-blue-500/15 dark:text-blue-300",
  Low: "bg-gray-100 text-gray-600",
};

export const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

export const isOverdue = (task) => {
  if (task.status === "Completed") return false;
  const due = new Date(`${task.dueDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};
