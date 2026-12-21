import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import ProjectsToolbar from "../components/projects/ProjectsToolbar";
import ProjectCard from "../components/projects/ProjectCard";
import CreateProjectModal from "../components/projects/CreateProjectModal";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { formatShortDate } from "../utils/dateText";

const emptyBox =
  "mt-6 rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center";

function extractArray(res, keys = []) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  for (const key of keys) {
    if (Array.isArray(res?.data?.[key])) return res.data[key];
    if (Array.isArray(res?.[key])) return res[key];
  }
  return [];
}

function normalizeProject(project, usersById = {}) {
  const managerName =
    project.manager && typeof project.manager === "object"
      ? project.manager.name
      : usersById[project.manager]?.name || project.manager || "Unassigned";

  const memberNames = Array.isArray(project.members)
    ? project.members.map((m) =>
        m && typeof m === "object" ? m.name : usersById[m]?.name || m
      )
    : [];

  return {
    ...project,
    id: project.id || project._id,
    description: project.description || "",
    status: project.status || "Active",
    progress: project.progress ?? 0,
    manager: managerName,
    members: memberNames,
    dueDate: project.dueDate
      ? formatShortDate(String(project.dueDate).slice(0, 10))
      : "No due date",
  };
}

const ProjectsList = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [projectsRes, usersRes] = await Promise.all([
          api.get("/projects"),
          api.get("/users?limit=100").catch((err) => {
            console.warn("GET /users failed:", err.message);
            return null;
          }),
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

        const usersMap = Object.fromEntries(
          fetchedUsers.map((u) => [u.id || u._id, u])
        );

        const rawProjects = extractArray(projectsRes, [
          "projects",
          "items",
          "docs",
          "results",
        ]);

        setUsers(fetchedUsers);
        setProjects(rawProjects.map((p) => normalizeProject(p, usersMap)));
      } catch (err) {
        if (isMounted) setError(err.message || "Failed to load projects.");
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
  const visibleProjects = canManage
    ? projects
    : projects.filter((project) => project.members?.includes(user?.name));

  const handleAddProject = (createdProject) => {
    const usersMap = Object.fromEntries(users.map((u) => [u.id || u._id, u]));
    setProjects((prev) => [normalizeProject(createdProject, usersMap), ...prev]);
  };

  const handleDeleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((project) => project.id !== id));
    } catch (err) {
      Swal.fire("Error", err.message || "Could not delete project.", "error");
    }
  };

  const filteredProjects = visibleProjects.filter((project) => {
    const matchesSearch = project.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesFilter =
      activeFilter === "All" || project.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <ProjectsToolbar
        search={search}
        onSearchChange={setSearch}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onCreateClick={() => setIsModalOpen(true)}
        canManage={canManage}
      />

      {loading ? (
        <div className={emptyBox} role="status">
          <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent motion-reduce:animate-none" />
          <p className="text-sm text-gray-500">Loading projects...</p>
        </div>
      ) : error ? (
        <div className={emptyBox}>
          <h3 className="text-lg font-semibold text-red-600">
            Couldn't load projects
          </h3>
          <p className="mt-2 text-gray-500">{error}</p>
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className={emptyBox}>
          <h3 className="text-lg font-semibold text-gray-800">
            No projects yet
          </h3>
          <p className="mt-2 text-gray-500">
            {canManage
              ? 'Click "Create Project" to add your first project.'
              : "You aren’t a member of any project yet."}
          </p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className={emptyBox}>
          <h3 className="text-lg font-semibold text-gray-800">
            No matching projects
          </h3>
          <p className="mt-2 text-gray-500">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={canManage ? handleDeleteProject : undefined}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <CreateProjectModal
          key={users.length}
          users={users}
          onClose={() => setIsModalOpen(false)}
          onSave={handleAddProject}
        />
      )}
    </div>
  );
};

export default ProjectsList;