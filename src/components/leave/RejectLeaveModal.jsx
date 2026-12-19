import { FormModal } from "../ui/Modal";
import { TextAreaField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { minLength, required } from "../../utils/validation";

const schema = {
  reason: [
    required("Write a reason so the employee understands."),
    minLength(5, "Add a bit more detail (at least 5 characters)."),
  ],
};

const RejectLeaveModal = ({ request, onClose, onConfirmReject }) => {
  const form = useForm({ initialValues: { reason: "" }, schema });

  if (!request) return null;

  const submit = form.handleSubmit(({ reason }) => {
    onConfirmReject(request.id, reason.trim());
    onClose();
  });

  return (
    <FormModal
      title="Reject leave request?"
      description={`${request.employee} · ${request.leaveType} · ${request.startDate} – ${request.endDate}`}
      onClose={onClose}
      onSubmit={submit}
      submitLabel="Reject request"
      danger
    >
      <TextAreaField
        label="Reason"
        required
        placeholder="Please write a reason for the employee."
        {...form.field("reason")}
      />
    </FormModal>
  );
};

export default RejectLeaveModal;
