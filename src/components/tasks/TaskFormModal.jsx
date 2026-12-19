import { FormModal } from "../ui/Modal";
import { DateField, SelectField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { todayISO } from "../../utils/dateText";
import { minLength, notPast, required } from "../../utils/validation";
import { priorities, statuses } from "../../data/tasks";

const statusNames = statuses.map((s) => s.name);

function TaskFormModal({
  task,
  projects,
  members,
  hideProject = false,
  title,
  submitLabel,
  onClose,
  onSave,
}) {
  const schema = {
    title: [
      required("Enter a task title."),
      minLength(3, "Title must be at least 3 characters."),
    ],
    project: [required("Choose a project.")],
    assignee: [required("Choose who is responsible for this task.")],
    dueDate: [
      required("Pick a due date."),
      notPast("Due date can’t be in the past.", task?.dueDate),
    ],
  };
  if (hideProject) delete schema.project;

  const form = useForm({
    initialValues: {
      title: task?.title ?? "",
      project: task?.project ?? "",
      assignee: task?.assignee ?? "",
      priority: task?.priority ?? "Medium",
      status: task?.status ?? "To Do",
      dueDate: task?.dueDate ?? "",
    },
    schema,
  });

  const submit = form.handleSubmit((values) => {
    const data = {
      ...values,
      title: values.title.trim(),
      project: values.project.trim(),
      assignee: values.assignee.trim(),
    };
    if (hideProject) delete data.project;
    onSave(data);
    onClose();
  });

  return (
    <FormModal
      title={title}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={submitLabel}
    >
      <TextField
        label="Task title"
        required
        placeholder="e.g. Checkout page layout"
        {...form.field("title")}
      />
      {!hideProject &&
        (projects?.length > 0 ? (
          <SelectField
            label="Project"
            required
            placeholder="Select project"
            options={projects.map((p) => p.name)}
            {...form.field("project")}
          />
        ) : (
          <TextField
            label="Project"
            required
            placeholder="e.g. Docan Shop"
            {...form.field("project")}
          />
        ))}
      {members?.length > 0 ? (
        <SelectField
          label="Assignee"
          required
          placeholder="Select assignee"
          options={members.map((m) => m.name)}
          {...form.field("assignee")}
        />
      ) : (
        <TextField
          label="Assignee"
          required
          placeholder="e.g. Sara Mostafa"
          {...form.field("assignee")}
        />
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="Priority"
          options={priorities}
          {...form.field("priority")}
        />
        <SelectField
          label="Status"
          options={statusNames}
          {...form.field("status")}
        />
      </div>
      <DateField
        label="Due date"
        required
        openUp
        min={todayISO()}
        {...form.field("dueDate")}
      />
    </FormModal>
  );
}

export default TaskFormModal;