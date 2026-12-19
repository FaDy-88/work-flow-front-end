import EmployeeFormModal from "../EmployeesManagement/EmployeeFormModal";

function AddEmployeeModal({ onClose, onSubmit }) {
  return (
    <EmployeeFormModal isOpen mode="add" onClose={onClose} onSave={onSubmit} />
  );
}

export default AddEmployeeModal;
