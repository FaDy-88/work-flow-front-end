import TaskFormModal from "../tasks/TaskFormModal";

const AddTaskModal = ({ members = [], onClose, onSave }) => (
  <TaskFormModal
    members={members}
    hideProject
    title="Add Task"
    submitLabel="Add Task"
    onClose={onClose}
    onSave={onSave}
  />
);

export default AddTaskModal;
