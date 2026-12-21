import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import TasksToolbar from "../components/tasks/TasksToolbar";
import TasksTable from "../components/tasks/TasksTable";
import CreateTaskModal from "../components/tasks/CreateTaskModal";
import EditTaskModal from "../components/tasks/EditTaskModal";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const emptyBox =
  "rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center";

function extractArray(res, keys = []) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  for (const key of keys) {
    if (Array.isArray(res?.data?.[key])) return res.data[key];
    if (Array.isArray(res?.[key])) return res[key];
  }
  return [];
}

function normalizeTask(raw, projectsById = {}, usersById = {}) {
  const projectName =
    raw.project && typeof raw.project === "object"
      ? raw.project.name
      : projectsById[raw.project]?.name || raw.project || "Unknown Project";

  const assigneeName =
    raw.assignee && typeof raw.assignee === "object"
      ? raw.assignee.name
      : usersById[raw.assignee]?.name || raw.assignee || "Unassigned";

  return {
    ...raw,
    id: raw.id || raw._id,
    code: raw.code || "WF-000",
    title: raw.title || "",
    project: projectName,
    assignee: assigneeName,
    priority: raw.priority || "Medium",
    status: raw.status || "To Do",
    dueDate: raw.dueDate ? String(raw.dueDate).slice(0, 10) : "",
  };
}

const TasksList = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [tasksRes, projectsRes, usersRes] = await Promise.all([
          api.get("/tasks"),
          api.get("/projects").catch(() => ({ data: [] })),
          api.get("/users?limit=100").catch(() => null),
        ]);

        if (!isMounted) return;

        let fetchedUsers = extractArray(usersRes, [
          "users",
          "items",
          "docs",
          "results",
        ]);
        if (fetchedUsers.length === 0) {
          const meRes = await api.get("/auth/me").catch(() => null);
          const meUser = meRes?.data?.user || meRes?.data;
          if (meUser && (meUser.id || meUser._id)) {
            fetchedUsers = [meUser];
          }
        }

        const fetchedProjects = extractArray(projectsRes, [
          "projects",
          "items",
          "docs",
          "results",
        ]).map((p) => ({
          id: p.id || p._id,
          name: p.name,
        }));

        const normalizedUsers = fetchedUsers.map((u) => ({
          id: u.id || u._id,
          name: u.name,
        }));

        const projectsMap = Object.fromEntries(
          fetchedProjects.map((p) => [p.id, p])
        );
        const usersMap = Object.fromEntries(
          normalizedUsers.map((u) => [u.id, u])
        );

        const rawTasks = extractArray(tasksRes, [
          "tasks",
          "items",
          "docs",
          "results",
        ]);

        setProjects(fetchedProjects);
        setUsers(normalizedUsers);
        setTasks(
          rawTasks.map((t) => normalizeTask(t, projectsMap, usersMap))
        );
      } catch (err) {
        if (isMounted) setError(err.message || "Failed to load tasks.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const canManage = user?.role !== "Employee";
  const scoped = canManage
    ? tasks
    : tasks.filter((task) => task.assignee === user?.name);
  const assignees = [...new Set(scoped.map((task) => task.assignee))];

  const handleClearFilters = () => {
    setStatus("");
    setPriority("");
    setAssignee("");
  };

  const handleOpenCreate = () => {
    if (projects.length === 0) {
      Swal.fire(
        "No projects found",
        "Create a project first before adding tasks.",
        "info"
      );
      return;
    }
    setIsModalOpen(true);
  };

  const handleAddTask = async (data) => {
    try {
      const projectObj = projects.find((p) => p.name === data.project);
      const assigneeObj = users.find((u) => u.name === data.assignee);

      const payload = {
        title: data.title,
        ...(projectObj?.id ? { project: projectObj.id } : {}),
        ...(assigneeObj?.id ? { assignee: assigneeObj.id } : {}),
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate,
      };

      const res = await api.post("/tasks", payload);
      const created = res?.data || res;

      const projectsMap = Object.fromEntries(projects.map((p) => [p.id, p]));
      const usersMap = Object.fromEntries(users.map((u) => [u.id, u]));

      setTasks((prev) => [
        normalizeTask(created, projectsMap, usersMap),
        ...prev,
      ]);
    } catch (err) {
      Swal.fire(
        "Couldn't create task",
        err.message || "Please check the fields and try again.",
        "error"
      );
    }
  };

  const handleEditTask = async (id, data) => {
    try {
      const projectObj = projects.find((p) => p.name === data.project);
      const assigneeObj = users.find((u) => u.name === data.assignee);

      const payload = {
        title: data.title,
        ...(projectObj?.id ? { project: projectObj.id } : {}),
        ...(assigneeObj?.id ? { assignee: assigneeObj.id } : {}),
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate,
      };

      const res = await api.put(`/tasks/${id}`, payload);
      const updated = res?.data || res;

      const projectsMap = Object.fromEntries(projects.map((p) => [p.id, p]));
      const usersMap = Object.fromEntries(users.map((u) => [u.id, u]));

      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? normalizeTask(updated, projectsMap, usersMap) : t
        )
      );
    } catch (err) {
      Swal.fire(
        "Couldn't update task",
        err.message || "Please check the fields and try again.",
        "error"
      );
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      Swal.fire("Error", err.message || "Could not delete task.", "error");
    }
  };

  const query = search.toLowerCase();
  const filteredTasks = scoped.filter(
    (task) =>
      (task.title.toLowerCase().includes(query) ||
        task.code.toLowerCase().includes(query) ||
        task.project.toLowerCase().includes(query)) &&
      (!status || task.status === status) &&
      (!priority || task.priority === priority) &&
      (!assignee || task.assignee === assignee)
  );

  return (
    <div>
      <TasksToolbar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        assignee={assignee}
        onAssigneeChange={setAssignee}
        assignees={assignees}
        onClearFilters={handleClearFilters}
        onCreateClick={handleOpenCreate}
        canManage={canManage}
      />

      <div className="mt-6">
        {loading ? (
          <div className={emptyBox} role="status">
            <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent motion-reduce:animate-none" />
            <p className="text-sm text-gray-500">Loading tasks...</p>
          </div>
        ) : error ? (
          <div className={emptyBox}>
            <h3 className="text-lg font-semibold text-red-600">
              Couldn't load tasks
            </h3>
            <p className="mt-2 text-gray-500">{error}</p>
          </div>
        ) : scoped.length === 0 ? (
          <div className={emptyBox}>
            <h3 className="text-lg font-semibold text-gray-800">
              No tasks yet
            </h3>
            <p className="mt-2 text-gray-500">
              {canManage
                ? 'Click "Create Task" to add your first task.'
                : "No tasks are assigned to you yet."}
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className={emptyBox}>
            <h3 className="text-lg font-semibold text-gray-800">
              No matching tasks
            </h3>
            <p className="mt-2 text-gray-500">
              Try a different search or filter.
            </p>
          </div>
        ) : (
          <TasksTable
            tasks={filteredTasks}
            canManage={canManage}
            onEdit={setEditingTask}
            onDelete={handleDeleteTask}
          />
        )}
      </div>

      {isModalOpen && (
        <CreateTaskModal
          projects={projects}
          members={users}
          onClose={() => setIsModalOpen(false)}
          onSave={handleAddTask}
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          projects={projects}
          members={users}
          onClose={() => setEditingTask(null)}
          onSave={handleEditTask}
        />
      )}
    </div>
  );
};

export default TasksList;