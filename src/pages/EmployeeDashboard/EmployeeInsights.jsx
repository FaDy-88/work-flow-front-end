import { useContext } from "react";
import { EmployeeData, Loading } from "./../EmployeeDashboard";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "min-w-0 rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-5";

const taskStatusStyles = {
  "To Do": "bg-gray-100 text-gray-600",
  Pending:
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  "In Progress":
    "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Review: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

const EmployeeInsights = () => {
  const { leaves, tasks } = useContext(EmployeeData);
  const loading = useContext(Loading);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className={`${card} xl:col-span-2`}>
        <h2 className="text-lg font-bold text-gray-900">My Tasks Today</h2>

        <ul className="mt-3">
          {loading &&
            [1, 2, 3].map((item) => (
              <li
                key={item}
                className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 last:border-0"
              >
                <div className="flex-1 space-y-2">
                  <div className={`h-4 w-48 max-w-full ${skeleton}`} />
                  <div className={`h-3 w-36 max-w-full ${skeleton}`} />
                </div>
                <div className={`h-7 w-24 rounded-full ${skeleton}`} />
              </li>
            ))}

          {!loading &&
            tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm last:border-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded border ${
                        task.status === "Completed"
                          ? "border-green-500 bg-green-500"
                          : "border-amber-400"
                      }`}
                    />
                    <h3 className="truncate font-medium text-gray-900">
                      {task.name}
                    </h3>
                  </div>
                  <p className="truncate text-gray-500">{task.project}</p>
                </div>

                <span
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                    taskStatusStyles[task.status] ?? taskStatusStyles["To Do"]
                  }`}
                >
                  {task.status}
                </span>
              </li>
            ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold text-gray-900">Leave Balance</h2>

        <ul className="mt-3 flex flex-col gap-3">
          {loading &&
            [1, 2, 3].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <div className={`h-4 w-24 ${skeleton}`} />
                <div className={`h-2.5 flex-1 ${skeleton}`} />
              </li>
            ))}

          {!loading &&
            leaves.map((leave) => {
              const percentage = leave.total
                ? (leave.days / leave.total) * 100
                : 0;

              return (
                <li key={leave.id} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 truncate text-gray-600">
                    {leave.name}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-semibold text-gray-900">
                    {leave.days}/{leave.total}
                  </span>
                </li>
              );
            })}
        </ul>
      </section>
    </div>
  );
};

export default EmployeeInsights;
