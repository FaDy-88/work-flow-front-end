import TaskFormModal from "./TaskFormModal";

const CreateTaskModal = ({ projects = [], members = [], onClose, onSave }) => (
  <TaskFormModal
    projects={projects}
    members={members}
    title="Create Task"
    submitLabel="Create Task"
    onClose={onClose}
    onSave={onSave}
  />
);

export default CreateTaskModal;