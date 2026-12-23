import Loader from "../components/ui/Loader";
import { useState } from "react";
import TasksToolbar from "../components/tasks/TasksToolbar";
import BoardColumn from "../components/tasks/board/BoardColumn";
import CreateTaskModal from "../components/tasks/CreateTaskModal";
import EditTaskModal from "../components/tasks/EditTaskModal";
import confirmDeleteTask from "../utils/confirmDeleteTask";
import { useTasks } from "../context/TasksContext";
import { useAuth } from "../context/AuthContext";
import { statuses } from "../data/tasks";

const emptyBox =
  "rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center";

function TaskBoard() {
  const { user: currentUser } = useAuth();
const { tasks, projects, members, addTask, editTask, deleteTask, moveTask, loading } = useTasks();

  const canManage =
    currentUser.role === "Manager" || currentUser.role === "Admin";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const myTasks = canManage
    ? tasks
    : tasks.filter((task) => task.assignee === currentUser.name);

  const assignees = [...new Set(myTasks.map((task) => task.assignee))];

  const handleClearFilters = () => {
    setStatus("");
    setPriority("");
    setAssignee("");
  };

  const handleDelete = async (task) => {
    if (await confirmDeleteTask(task)) deleteTask(task.id);
  };

  const query = search.toLowerCase();
  const filteredTasks = myTasks.filter(
    (task) =>
      (task.title.toLowerCase().includes(query) ||
        task.code.toLowerCase().includes(query) ||
        task.project.toLowerCase().includes(query)) &&
      (!status || task.status === status) &&
      (!priority || task.priority === priority) &&
      (!assignee || task.assignee === assignee),
  );

  if (loading && tasks.length === 0) return <Loader text="Loading board..." />;

  return (
    <div className="flex flex-col gap-4">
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
        onCreateClick={() => setIsCreateOpen(true)}
        canManage={canManage}
      />

      {myTasks.length === 0 ? (
        <div className={emptyBox}>
          <h3 className="text-lg font-semibold text-gray-900">No tasks yet</h3>
          <p className="mt-2 text-gray-500">
            {canManage
              ? 'Click "Create Task" to add your first task.'
              : "No tasks are assigned to you yet."}
          </p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className={emptyBox}>
          <h3 className="text-lg font-semibold text-gray-900">
            No matching tasks
          </h3>
          <p className="mt-2 text-gray-500">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statuses.map((s) => (
            <BoardColumn
              key={s.name}
              status={s}
              tasks={filteredTasks.filter((task) => task.status === s.name)}
              canManage={canManage}
              onEdit={setEditingTask}
              onDelete={handleDelete}
              onMove={moveTask}
            />
          ))}
        </div>
      )}

{isCreateOpen && (
  <CreateTaskModal
    projects={projects}
    members={members}
    onClose={() => setIsCreateOpen(false)}
    onSave={addTask}
  />
)}

{editingTask && (
  <EditTaskModal
    task={editingTask}
    projects={projects}
    members={members}
    onClose={() => setEditingTask(null)}
    onSave={editTask}
  />
)}
    </div>
  );
}

export default TaskBoard;
