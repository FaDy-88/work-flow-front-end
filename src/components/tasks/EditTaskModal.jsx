import TaskFormModal from "./TaskFormModal";

const EditTaskModal = ({
  task,
  projects = [],
  members = [],
  onClose,
  onSave,
}) => (
  <TaskFormModal
    task={task}
    projects={projects}
    members={members}
    title="Edit Task"
    submitLabel="Save changes"
    onClose={onClose}
    onSave={(data) => onSave(task.id, data)}
  />
);

export default EditTaskModal;
