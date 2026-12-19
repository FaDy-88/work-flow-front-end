import { useContext } from "react";
import { AdminData, Loading } from "../AdminDashboard";
import { getInitials } from "../../utils/initials";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "min-w-0 rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-5";

const leaveStatusStyles = {
  Pending:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  Approved:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  Rejected: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const Insights = () => {
  const { departments, leaveRequests } = useContext(AdminData);
  const loading = useContext(Loading);
  const pending = leaveRequests.filter(
    (request) => request.status === "Pending",
  );

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className={`${card} xl:col-span-2`}>
        <h2 className="text-lg font-bold text-gray-900">
          Employees by department
        </h2>

        <ul className="mt-4 flex flex-col gap-3">
          {loading
            ? [1, 2, 3, 4].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <div className={`h-4 w-28 ${skeleton}`} />
                  <div className={`h-2.5 flex-1 ${skeleton}`} />
                  <div className={`h-4 w-8 ${skeleton}`} />
                </li>
              ))
            : departments.map((department) => (
                <li
                  key={department.id}
                  className="flex items-center gap-3 text-sm sm:gap-4"
                >
                  <span className="w-28 shrink-0 truncate font-medium text-gray-900 sm:w-36">
                    {department.Name}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${department.percentage}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-gray-500">
                    {department.num}
                  </span>
                </li>
              ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold text-gray-900">
          Pending leave requests
        </h2>

        <ul className="mt-3 flex flex-col">
          {loading &&
            [1, 2, 3].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-0"
              >
                <div
                  className={`h-10 w-10 shrink-0 rounded-full ${skeleton}`}
                />
                <div className="flex-1 space-y-2">
                  <div className={`h-4 w-28 ${skeleton}`} />
                  <div className={`h-3 w-36 max-w-full ${skeleton}`} />
                </div>
              </li>
            ))}

          {!loading &&
            pending.map((request) => (
              <li
                key={request.id}
                className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-0"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-fg">
                  {getInitials(request.Name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {request.Name}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {request.type} · {request.time}
                  </p>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${leaveStatusStyles[request.status]}`}
                >
                  {request.status}
                </span>
              </li>
            ))}

          {!loading && pending.length === 0 && (
            <li className="py-6 text-center text-sm text-gray-500">
              No pending requests.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};

export default Insights;
