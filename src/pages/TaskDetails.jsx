import Loader from "../components/ui/Loader";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormError, SelectField, TextField } from "../components/ui/fields";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TasksContext";
import useForm from "../hooks/useForm";
import useRoleBase from "../hooks/useRoleBase";
import { priorities, priorityStyles, statuses } from "../data/tasks";
import confirmDeleteTask from "../utils/confirmDeleteTask";
import { required } from "../utils/validation";
import { btnBase, btnOutline, btnPrimary } from "../styles/ui";

const statusNames = statuses.map((s) => s.name);

const statusStyles = {
  "To Do": "bg-gray-100 text-gray-600",
  "In Progress":
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Review: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Completed:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

const btnDangerOutline = `${btnBase} border border-red-300 text-red-600 hover:bg-red-50 active:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/15 dark:active:bg-red-500/25`;

const managerSchema = {
  assignee: [required("Choose who is responsible for this task.")],
  dueDate: [required("Pick a due date.")],
};

function TaskDetailsForm({ task }) {
  const navigate = useNavigate();
  const base = useRoleBase();
  const { user } = useAuth();
  const { editTask, deleteTask, updateMyTask, addComment } = useTasks();
  const [commentText, setCommentText] = useState("");
  const canManage = user.role !== "Employee";
  const [checklist, setChecklist] = useState(task.checklist || []);
  const comments = task.comments || [];

  const form = useForm({
    initialValues: {
      assignee: task.assignee || "",
      dueDate: task.dueDate?.slice(0, 10) || "",
      status: task.status || "To Do",
      priority: task.priority || "Medium",
    },
    schema: canManage ? managerSchema : {},
  });

  const goBack = () =>
    window.history.length > 1 ? navigate(-1) : navigate(`${base}/tasks`);

  const toggleItem = (id) =>
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );

  const sendComment = async () => {
    const text = commentText.trim();
    if (text && (await addComment(task.id, text))) setCommentText("");
  };

  const save = form.handleSubmit((values) => {
    if (!canManage) {
      updateMyTask(task.id, { status: values.status, checklist });
      goBack();
      return;
    }
    editTask(task.id, {
      ...values,
      assignee: values.assignee.trim(),
      checklist,
    });
    goBack();
  });

  const handleDelete = async () => {
    if (await confirmDeleteTask(task)) {
      deleteTask(task.id);
      navigate(`${base}/tasks`, { replace: true });
    }
  };

  const { status, priority } = form.values;

  return (
    <div className="mx-auto max-w-3xl">
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link
          to={`${base}/tasks`}
          className="transition-colors hover:text-brand-fg"
        >
          Tasks
        </Link>
        <span>/</span>
        <span className="font-mono text-gray-700">{task.code}</span>
      </nav>

      <form
        noValidate
        onSubmit={save}
        className="rounded-xl border border-gray-200 bg-base-100 p-5 shadow-sm sm:p-6"
      >
        <p className="font-mono text-sm text-gray-500">
          {task.code} · {task.project}
        </p>
        <h1 className="mt-1 break-words text-xl font-bold text-gray-900">
          {task.title}
        </h1>

        <div className="mt-3 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] ?? statusStyles["To Do"]}`}
          >
            {status}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[priority]}`}
          >
            {priority}
          </span>
        </div>

        <div className="mt-6 space-y-4">
          <FormError message={form.errors.form} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Assignee"
              required={canManage}
              disabled={!canManage}
              {...form.field("assignee")}
            />
            <TextField
              label="Due date"
              required={canManage}
              type="date"
              disabled={!canManage}
              {...form.field("dueDate")}
            />
            <SelectField
              label="Status"
              options={statusNames}
              {...form.field("status")}
            />
            <SelectField
              label="Priority"
              options={priorities}
              disabled={!canManage}
              {...form.field("priority")}
            />
          </div>
        </div>

        <section className="mt-6">
          <h2 className="mb-2 font-bold text-gray-900">Description</h2>
          <p className="text-sm leading-6 text-gray-500">
            {task.description || "No description available."}
          </p>
        </section>

        <section className="mt-6">
          <h2 className="mb-2 font-bold text-gray-900">Checklist</h2>
          <div className="divide-y divide-gray-100">
            {checklist.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-2 py-3 text-sm text-gray-700"
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleItem(item.id)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span
                  className={item.completed ? "text-gray-400 line-through" : ""}
                >
                  {item.title}
                </span>
              </label>
            ))}
            {checklist.length === 0 && (
              <p className="py-2 text-sm text-gray-400">No checklist items.</p>
            )}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-3 font-bold text-gray-900">Comments</h2>
          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">
                  {comment.author?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold">{comment.author}</span>{" "}
                    {comment.text}
                  </p>
                  <p className="text-xs text-gray-400">{comment.time}</p>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-sm text-gray-400">No comments yet.</p>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              aria-label="Add a comment"
              placeholder="Write a comment..."
              maxLength={1000}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  sendComment();
                }
              }}
              className="input input-bordered min-w-0 flex-1"
            />
            <button type="button" onClick={sendComment} className={btnPrimary}>
              Send
            </button>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap justify-end gap-2">
          {canManage && (
            <button
              type="button"
              onClick={handleDelete}
              className={`${btnDangerOutline} mr-auto px-4 py-2.5`}
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={goBack}
            className={`${btnOutline} px-4 py-2.5`}
          >
            Cancel
          </button>
          <button type="submit" className={`${btnPrimary} px-4 py-2.5`}>
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}

function TaskDetails() {
  const { taskId } = useParams();
  const { tasks, loading } = useTasks();
  const base = useRoleBase();

  const task = tasks.find((t) => t.code === taskId || String(t.id) === taskId);

  if (!task && loading) return <Loader text="Loading task..." />;

  if (!task) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-gray-300 bg-base-100 px-6 py-14 text-center">
        <h1 className="text-lg font-semibold text-gray-900">Task not found</h1>
        <p className="mt-2 text-sm text-gray-500">
          It may have been deleted, or you don’t have access to it.
        </p>
        <Link to={`${base}/tasks`} className={`${btnPrimary} mt-5 px-4 py-2.5`}>
          Back to tasks
        </Link>
      </div>
    );
  }

  return <TaskDetailsForm key={task.id} task={task} />;
}

export default TaskDetails;
