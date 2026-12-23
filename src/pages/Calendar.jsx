import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Loader from "../components/ui/Loader";
import useRoleBase from "../hooks/useRoleBase";
import { api } from "../services/api";
import { btnOutline } from "../styles/ui";

const colors = {
  task: "bg-brand-soft text-brand-fg",
  project: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  leave: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
};
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function loadEvents(base) {
  const [tasks, projects, leaves] = await Promise.all([
    api.get("/tasks"),
    api.get("/projects"),
    api.get("/leaves?status=Approved&limit=100"),
  ]);
  const events = [];
  const add = (date, type, label, to) =>
    date && events.push({ date: date.slice(0, 10), type, label, to });

  tasks.data.forEach((t) => add(t.dueDate, "task", t.title, `${base}/tasks/${t.code}`));
  projects.data.forEach((p) => add(p.dueDate, "project", p.name, `${base}/projects/${p.id}`));
  leaves.data.forEach((l) => {
    const day = new Date(l.startDate);
    const end = new Date(l.endDate);
    for (; day <= end; day.setUTCDate(day.getUTCDate() + 1)) {
      add(day.toISOString(), "leave", `${l.employee?.name ?? "Leave"} off`, `${base}/leave-requests`);
    }
  });
  return events;
}

function Calendar() {
  const base = useRoleBase();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(() => keyOf(new Date()));

  useEffect(() => {
    loadEvents(base)
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [base]);

  if (loading) return <Loader text="Loading calendar..." />;

  const move = (step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array(month.getDay()).fill(null),
    ...Array.from({ length }, (_, i) => keyOf(new Date(month.getFullYear(), month.getMonth(), i + 1))),
  ];
  const dayEvents = events.filter((e) => e.date === selected);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">
          {month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </h1>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous month" onClick={() => move(-1)} className={`${btnOutline} px-3 py-2`}>
            <FiChevronLeft />
          </button>
          <button type="button" aria-label="Next month" onClick={() => move(1)} className={`${btnOutline} px-3 py-2`}>
            <FiChevronRight />
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-7 overflow-hidden rounded-2xl border border-gray-200 bg-base-100">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="border-b border-gray-200 py-2 text-center text-xs font-semibold text-gray-500">
            {d}
          </div>
        ))}
        {cells.map((key, i) =>
          key ? (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              className={`flex min-h-16 min-w-0 cursor-pointer flex-col gap-1 border-b border-r border-gray-100 p-1 text-left sm:min-h-24 ${
                key === selected ? "ring-2 ring-inset ring-brand" : ""
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  key === keyOf(new Date()) ? "bg-brand font-bold text-white" : "text-gray-700"
                }`}
              >
                {Number(key.slice(8))}
              </span>
              {events
                .filter((e) => e.date === key)
                .slice(0, 2)
                .map((e, n) => (
                  <span key={n} className={`hidden truncate rounded px-1 text-[11px] sm:block ${colors[e.type]}`}>
                    {e.label}
                  </span>
                ))}
              {events.some((e) => e.date === key) && <span className="h-1.5 w-1.5 rounded-full bg-brand sm:hidden" />}
            </button>
          ) : (
            <div key={`empty-${i}`} className="border-b border-r border-gray-100" />
          ),
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-base-100 p-5">
        <h2 className="mb-3 font-semibold text-gray-900">{selected}</h2>
        {dayEvents.length === 0 && <p className="text-sm text-gray-500">Nothing due on this day.</p>}
        <ul className="flex flex-col gap-2">
          {dayEvents.map((e, n) => (
            <li key={n}>
              <Link to={e.to} className={`block rounded-lg px-3 py-2 text-sm ${colors[e.type]}`}>
                {e.type}: {e.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Calendar;
