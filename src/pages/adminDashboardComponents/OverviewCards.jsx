import { useContext } from "react";
import { AdminData, Loading } from "../AdminDashboard";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "flex flex-col gap-0.5 rounded-2xl border border-gray-200 bg-base-100 px-5 py-4 shadow-sm";

const OverviewCards = () => {
  const {
    totalEmployees,
    employeesThisMonth,
    activeProjects,
    projectsThisMonth,
    leaveRequestsNum,
    openTasks,
    overdue,
  } = useContext(AdminData);
  const loading = useContext(Loading);

  const cards = [
    {
      label: "Total Employees",
      value: totalEmployees,
      note: `+${employeesThisMonth} this month`,
    },
    {
      label: "Active Projects",
      value: activeProjects,
      note: `${projectsThisMonth} due this month`,
    },
    {
      label: "Pending Leave Requests",
      value: leaveRequestsNum,
      note: "Across all teams",
    },
    { label: "Open Tasks", value: openTasks, note: `${overdue} overdue` },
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

export default OverviewCards;
