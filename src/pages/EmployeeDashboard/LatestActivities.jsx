import { useContext } from "react";
import { EmployeeData, Loading } from "./../EmployeeDashboard";
import LatestAnnouncements from "../../components/dashboard/LatestAnnouncements";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "min-w-0 rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-5";

const LatestActivities = () => {
  const { projects, announcements } = useContext(EmployeeData);
  const loading = useContext(Loading);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className={`${card} xl:col-span-2`}>
        <h2 className="text-lg font-bold text-gray-900">My Projects</h2>

        <ul className="mt-3 flex flex-col gap-4">
          {loading &&
            [1, 2, 3].map((item) => (
              <li key={item} className="space-y-2">
                <div className={`h-5 w-52 max-w-full ${skeleton}`} />
                <div className={`h-2.5 w-full ${skeleton}`} />
              </li>
            ))}

          {!loading &&
            projects.map((project) => (
              <li key={project.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-gray-900">
                    {project.name}
                  </span>
                  <span className="shrink-0 font-medium text-gray-900">
                    {project.progress}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={project.name}
                  aria-valuenow={project.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100"
                >
                  <div
                    className={`h-full rounded-full ${
                      project.progress >= 75 ? "bg-emerald-500" : "bg-brand"
                    }`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </li>
            ))}
        </ul>
      </section>

      <LatestAnnouncements announcements={announcements} loading={loading} />
    </div>
  );
};

export default LatestActivities;
