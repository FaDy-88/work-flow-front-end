import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { FiDownload } from "react-icons/fi";
import Loader from "../components/ui/Loader";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { btnOutline } from "../styles/ui";

const card = "rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-sm";

function Bars({ title, rows, unit = "" }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className={card}>
      <h2 className="mb-3 font-semibold text-gray-900">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-gray-500">No data yet.</p>}
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.id}>
            <div className="mb-1 flex justify-between gap-2 text-sm">
              <span className="truncate text-gray-700">{r.label}</span>
              <span className="font-semibold text-gray-900">{r.value}{unit}</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${(r.value / (unit ? 100 : max)) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const countBy = (items, getKey) => {
  const counts = {};
  items.forEach((item) => {
    const key = getKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
  });
  return Object.entries(counts).map(([label, value]) => ({ id: label, label, value }));
};

// Quote values so commas and formulas stay plain text in Excel
const csvCell = (value) => `"${String(value ?? "").replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;

function Reports() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/tasks"), api.get("/projects")])
      .then(([t, p]) => setData({ tasks: t.data, projects: p.data }))
      .catch((err) => setError(err.message));
  }, []);

  if (user.role === "Employee") return <Navigate to="/employee/dashboard" replace />;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <Loader text="Loading reports..." />;

  const { tasks, projects } = data;
  const today = new Date().toISOString().slice(0, 10);
  const done = tasks.filter((t) => t.status === "Completed");
  const open = tasks.filter((t) => t.status !== "Completed");
  const overdue = open.filter((t) => t.dueDate && t.dueDate.slice(0, 10) < today);
  const stats = [
    ["Total tasks", tasks.length],
    ["Completion rate", `${tasks.length ? Math.round((done.length / tasks.length) * 100) : 0}%`],
    ["Overdue", overdue.length],
    ["Projects", projects.length],
  ];

  const download = () => {
    const rows = [
      ["Code", "Title", "Project", "Assignee", "Status", "Priority", "Due date"],
      ...tasks.map((t) => [t.code, t.title, t.project?.name, t.assignee?.name, t.status, t.priority, t.dueDate?.slice(0, 10)]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "workflow-tasks.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <button type="button" onClick={download} className={`${btnOutline} px-4 py-2`}>
          <FiDownload /> Export CSV
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Bars title="Tasks by status" rows={countBy(tasks, (t) => t.status)} />
        <Bars title="Tasks by priority" rows={countBy(tasks, (t) => t.priority)} />
        <Bars title="Project progress" unit="%" rows={projects.map((p) => ({ id: p.id, label: p.name, value: p.progress }))} />
        <Bars title="Open tasks per person" rows={countBy(open, (t) => t.assignee?.name ?? "Unassigned")} />
      </div>
    </div>
  );
}

export default Reports;
