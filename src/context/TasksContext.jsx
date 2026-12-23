import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";

const TasksContext = createContext(null);

const toTask = (t) => ({
  ...t,
  project: t.project?.name ?? "Unknown Project",
  assignee: t.assignee?.name ?? "Unassigned",
  dueDate: t.dueDate?.slice(0, 10) ?? "",
  checklist: (t.checklist ?? []).map((c) => ({
    id: c.id || c._id,
    title: c.text,
    completed: c.completed,
  })),
  comments: (t.comments ?? []).map((c) => ({
    id: c.id || c._id,
    text: c.text,
    author: c.user?.name ?? "User",
    time: new Date(c.createdAt).toLocaleString(),
  })),
});

const showError = (err) => Swal.fire("Error", err.message, "error");

function TasksProvider({ children }) {
  const { token, user } = useAuth();
  const { pathname } = useLocation();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loadedPath, setLoadedPath] = useState("");

  useEffect(() => {
    // only these pages use this context
    const needsData = /\/(board|tasks\/[^/]+|manager\/dashboard)\/?$/.test(pathname);
    if (!token || !needsData) return;
    let cancelled = false;

    Promise.all([
      api.get("/tasks"),
      api.get("/projects"),
      api.get("/users?limit=100").catch(() => ({ data: [] })),
    ])
      .then(([t, p, u]) => {
        if (cancelled) return;
        setTasks(t.data.map(toTask));
        setProjects(p.data);
        setMembers(u.data);
      })
      .catch((err) => !cancelled && showError(err))
      .finally(() => !cancelled && setLoadedPath(pathname));

    return () => {
      cancelled = true;
    };
  }, [token, pathname]);

  // الفورم بيرجع أسامي، والـ API محتاج ids
  const toPayload = ({ project, assignee, checklist, ...rest }) => ({
    ...rest,
    project: projects.find((p) => p.name === project)?.id,
    assignee: members.find((m) => m.name === assignee)?.id,
    checklist: checklist?.map((c) => ({
      _id: c.id,
      text: c.title,
      completed: c.completed,
    })),
  });

  const addTask = async (data) => {
    try {
      const res = await api.post("/tasks", toPayload(data));
      setTasks((prev) => [...prev, toTask(res.data)]);
    } catch (err) {
      showError(err);
    }
  };

  const editTask = async (id, data) => {
    try {
      const res = await api.patch(`/tasks/${id}`, toPayload(data));
      setTasks((prev) => prev.map((t) => (t.id === id ? toTask(res.data) : t)));
    } catch (err) {
      showError(err);
    }
  };

  const replaceTask = (id, data) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? toTask(data) : t)));

  const updateMyTask = async (id, { status, checklist }) => {
    try {
      const res = await api.patch(`/tasks/${id}/my-progress`, {
        status,
        completedItems: checklist.filter((c) => c.completed).map((c) => c.id),
      });
      replaceTask(id, res.data);
    } catch (err) {
      showError(err);
    }
  };

  const addComment = async (id, text) => {
    try {
      const res = await api.post(`/tasks/${id}/comments`, { text });
      replaceTask(id, res.data);
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  // Move the card first, then save. Put it back if the request fails.
  const moveTask = async (id, status) => {
    const before = tasks.find((t) => t.id === id);
    if (!before || before.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    try {
      const res =
        user.role === "Employee"
          ? await api.patch(`/tasks/${id}/my-progress`, { status })
          : await api.patch(`/tasks/${id}`, { status });
      replaceTask(id, res.data);
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? before : t)));
      showError(err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      showError(err);
    }
  };

  const loading = loadedPath !== pathname;

  return (
    <TasksContext.Provider
      value={{ tasks, projects, members, loading, addTask, editTask, deleteTask, updateMyTask, addComment, moveTask }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context) throw new Error("useTasks must be used inside TasksProvider");
  return context;
}

export default TasksProvider;