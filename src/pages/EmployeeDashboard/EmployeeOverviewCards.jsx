import { useContext } from "react";
import { EmployeeData, Loading } from "./../EmployeeDashboard";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "flex flex-col gap-0.5 rounded-2xl border border-gray-200 bg-base-100 px-5 py-4 shadow-sm";

const EmployeeOverviewCards = () => {
  const {
    openTasks,
    leaveBalance,
    tasksDueThisMonth,
    inProgress,
    completedTasksThisMonth,
    completedTasksLastMonth,
  } = useContext(EmployeeData);
  const loading = useContext(Loading);

  const diff = completedTasksThisMonth - completedTasksLastMonth;

  const cards = [
    {
      label: "Open Tasks",
      value: openTasks,
      note: `${tasksDueThisMonth} due this month`,
    },
    {
      label: "In Progress",
      value: inProgress,
      note: inProgress > 0 ? "Keep going" : "Nothing in progress",
    },
    {
      label: "Completed This Month",
      value: completedTasksThisMonth,
      note: `${diff >= 0 ? "+" : ""}${diff} vs last month`,
    },
    {
      label: "Leave Balance",
      value: `${leaveBalance} days`,
      note: "Annual leave left",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {loading
        ? [1, 2, 3, 4].map((item) => (
            <div key={item} className={`${card} gap-2`}>
              <div className={`h-4 w-32 ${skeleton}`} />
              <div className={`h-7 w-12 ${skeleton}`} />
              <div className={`h-4 w-36 ${skeleton}`} />
            </div>
          ))
        : cards.map(({ label, value, note }) => (
            <div key={label} className={card}>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{note}</p>
            </div>
          ))}
    </div>
  );
};

export default EmployeeOverviewCards;
