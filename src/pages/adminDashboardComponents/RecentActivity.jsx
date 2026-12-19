import { useContext } from "react";
import { AdminData, Loading } from "../AdminDashboard";
import LatestAnnouncements from "../../components/dashboard/LatestAnnouncements";
import { getInitials } from "../../utils/initials";

const skeleton = "rounded bg-gray-200 animate-pulse";
const card =
  "min-w-0 rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-5";

const RecentActivity = () => {
  const { announcements, activities } = useContext(AdminData);
  const loading = useContext(Loading);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className={`${card} xl:col-span-2`}>
        <h2 className="text-lg font-bold text-gray-900">System activity</h2>

        <ul className="mt-3 flex flex-col">
          {loading &&
            [1, 2, 3].map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 border-b border-gray-100 py-3 last:border-0"
              >
                <div
                  className={`h-10 w-10 shrink-0 rounded-full ${skeleton}`}
                />
                <div className="flex-1 space-y-2">
                  <div className={`h-4 w-3/4 ${skeleton}`} />
                  <div className={`h-3 w-24 ${skeleton}`} />
                </div>
              </li>
            ))}

          {!loading &&
            activities.map((activity) => (
              <li
                key={activity.id}
                className="flex items-start gap-3 border-b border-gray-100 py-3 last:border-0"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-fg">
                  {getInitials(activity.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-gray-900">
                    <span className="font-semibold">{activity.name}</span> ·{" "}
                    {activity.action}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </li>
            ))}
        </ul>
      </section>

      <LatestAnnouncements announcements={announcements} loading={loading} />
    </div>
  );
};

export default RecentActivity;
