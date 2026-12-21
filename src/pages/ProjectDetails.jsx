import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import ProjectHeader from "../components/projectDetails/ProjectHeader";
import ProjectTabs from "../components/projectDetails/ProjectTabs";
import ProjectTasksTable from "../components/projectDetails/ProjectTasksTable";
import TeamMembersList from "../components/projectDetails/TeamMembersList";
import AddTaskModal from "../components/projectDetails/AddTaskModal";
import EditProjectModal from "../components/projectDetails/EditProjectModal";
import useRoleBase from "../hooks/useRoleBase";
import { api } from "../services/api";

function extractArray(res, keys = []) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  for (const key of keys) {
    if (Array.isArray(res?.data?.[key])) return res.data[key];
    if (Array.isArray(res?.[key])) return res[key];
  }
  return [];
}

function normalizeProject(raw) {
  const managerObj =
    raw.manager && typeof raw.manager === "object" ? raw.manager : null;

  const normalizedMembers = Array.isArray(raw.members)
    ? raw.members.map((m) =>
        m && typeof m === "object"
          ? {
              id: m.id || m._id,
              name: m.name || "Unknown",
              role: m.jobTitle || m.role || "Team member",
            }
          : { id: m, name: String(m), role: "Team member" }
      )
    : [];

  return {
    ...raw,
    id: raw.id || raw._id,
    name: raw.name || "",
    description: raw.description || "",
    status: raw.status || "Active",
    manager: managerObj ? managerObj.name : raw.manager || "",
    managerId: managerObj ? managerObj.id || managerObj._id : raw.manager || "",
    dueDate: raw.dueDate ? String(raw.dueDate).slice(0, 10) : "",
    membersList: normalizedMembers,
  };
}

function normalizeTask(raw, usersList = []) {
  const assigneeName =
    raw.assignee && typeof raw.assignee === "object"
      ? raw.assignee.name
      : usersList.find((u) => (u.id || u._id) === raw.assignee)?.name ||
        raw.assignee ||
        "Unassigned";

  return {
    ...raw,
    id: raw.id || raw._id,
    code: raw.code || "WF-000",
    title: raw.title || "",
    assignee: assigneeName,
    priority: raw.priority || "Medium",
    status: raw.status || "To Do",
    dueDate: raw.dueDate ? String(raw.dueDate).slice(0, 10) : "",
  };
}

const ProjectDetails = () => {
  const params = useParams();
  const projectId = params.projectId || params.id;
  const base = useRoleBase();

  const [project, setProject] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProjectData() {
      if (!projectId) {
        setError("Missing project ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [projectRes, tasksRes, usersRes] = await Promise.all([
          api.get(`/projects/${projectId}`),
          api.get(`/tasks?project=${projectId}`).catch(() => ({ data: [] })),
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

        const rawProject = projectRes?.data || projectRes;
        const normalizedProj = normalizeProject(rawProject);
        const rawTasks = extractArray(tasksRes, [
          "tasks",
          "items",
          "docs",
          "results",
        ]);

        const lookupUsers = [
          ...normalizedProj.membersList,
          ...fetchedUsers.map((u) => ({
            id: u.id || u._id,
            name: u.name,
            role: u.jobTitle || u.role || "Team member",
          })),
        ];

        setAllUsers(fetchedUsers);
        setProject(normalizedProj);
        setMembers(normalizedProj.membersList);
        setTasks(rawTasks.map((t) => normalizeTask(t, lookupUsers)));
      } catch (err) {
        if (isMounted) setError(err.message || "Failed to load project.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProjectData();
    return () => {
      isMounted = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <div role="status" className="rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center">
        <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent motion-reduce:animate-none" />
        <p className="text-sm text-gray-500">Loading project details...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center">
        <h3 className="text-lg font-semibold text-red-600">
          Couldn't load project
        </h3>
        <p className="mt-2 text-gray-500">{error || "Project not found."}</p>
        <Link
          to={`${base}/projects`}
          className="mt-4 inline-block text-sm font-medium text-brand-fg hover:underline"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  const tasksTotal = tasks.length;
  const tasksDone = tasks.filter((task) => task.status === "Completed").length;
  const progress = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;

  const assignableUsers =
    members.length > 0
      ? members
      : allUsers.map((u) => ({
          id: u.id || u._id,
          name: u.name,
          role: u.jobTitle || u.role || "Team member",
        }));

  const handleAddTask = async (taskData) => {
    try {
      const assigneeObj = assignableUsers.find(
        (m) => m.name === taskData.assignee
      );

      const payload = {
        title: taskData.title,
        project: project.id,
        ...(assigneeObj?.id ? { assignee: assigneeObj.id } : {}),
        priority: taskData.priority,
        status: taskData.status,
        dueDate: taskData.dueDate,
      };

      const res = await api.post("/tasks", payload);
      const created = res?.data || res;
      setTasks((prev) => [normalizeTask(created, assignableUsers), ...prev]);
    } catch (err) {
      Swal.fire(
        "Couldn't add task",
        err.message || "Please check the task details and try again.",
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

  const handleEditProject = (updatedRawProject) => {
    const normalizedProj = normalizeProject(updatedRawProject);
    setProject(normalizedProj);
    setMembers(normalizedProj.membersList);
  };

  return (
    <div>
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link
          to={`${base}/projects`}
          className="transition-colors hover:text-brand-fg"
        >
          Projects
        </Link>
        <span>/</span>
        <span className="wrap-break-word text-gray-700">
          {project.name || "—"}
        </span>
      </nav>

      <ProjectHeader
        project={{
          ...project,
          progress,
          tasksDone,
          tasksTotal,
          membersCount: members.length,
        }}
        onEditClick={() => setIsEditModalOpen(true)}
      />

      <ProjectTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === "Overview" && (
          <div className="grid grid-cols-1 gap-6 2xl:grid-cols-3">
            <div className="min-w-0 2xl:col-span-2">
              <ProjectTasksTable
                tasks={tasks}
                onAddClick={() => setIsTaskModalOpen(true)}
                onDelete={handleDeleteTask}
              />
            </div>

            <TeamMembersList members={members} />
          </div>
        )}
        {activeTab === "Tasks" && <p>Tasks content</p>}
        {activeTab === "Team" && <p>Team content</p>}
        {activeTab === "Activity" && <p>Activity content</p>}
      </div>

      {isTaskModalOpen && (
        <AddTaskModal
          members={assignableUsers}
          onClose={() => setIsTaskModalOpen(false)}
          onSave={handleAddTask}
        />
      )}

      {isEditModalOpen && (
        <EditProjectModal
          project={project}
          users={allUsers.length > 0 ? allUsers : members}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditProject}
        />
      )}
    </div>
  );
};

export default ProjectDetails;