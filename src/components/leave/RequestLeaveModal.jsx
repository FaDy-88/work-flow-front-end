import { FormModal } from "../ui/Modal";
import { SelectField, TextAreaField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import {
  countWorkingDays,
  formatShortDate,
  todayISO,
} from "../../utils/dateText";
import { minLength, notBefore, required } from "../../utils/validation";
import { createId } from "../../utils/id";

const BALANCE_KEYS = {
  "Annual leave": "annual",
  "Sick leave": "sick",
  Emergency: "emergency",
};
const LEAVE_TYPES = [...Object.keys(BALANCE_KEYS), "Unpaid leave"];

const makeSchema = (remaining) => ({
  leaveType: [required("Choose a leave type.")],
  startDate: [required("Pick the first day of your leave.")],
  endDate: [
    required("Pick the last day of your leave."),
    notBefore("startDate", "The end date can’t be before the start date."),
    (value, values) => {
      const days = countWorkingDays(values.startDate, value);
      const left = remaining(values.leaveType);
      return days > left
        ? `You asked for ${days} days, but only ${left} are left.`
        : "";
    },
  ],
  reason: [
    required("Tell your manager why you need this leave."),
    minLength(10, "Add a bit more detail (at least 10 characters)."),
  ],
});

const RequestLeaveModal = ({
  isOpen,
  onClose,
  onSubmitRequest,
  currentUser,
}) => {
  // Unpaid leave has no limit
  const remaining = (type) => {
    const balance = currentUser?.leaveBalance?.[BALANCE_KEYS[type]];
    return balance ? balance.total - balance.used : Infinity;
  };
  const form = useForm({
    initialValues: {
      leaveType: "Annual leave",
      startDate: "",
      endDate: "",
      reason: "",
    },
    schema: makeSchema(remaining),
  });

  if (!isOpen) return null;

  const { leaveType, startDate, endDate } = form.values;
  const days = countWorkingDays(startDate, endDate);
  const left = remaining(leaveType);

  const submit = form.handleSubmit((v) => {
    onSubmitRequest({
      id: createId(),
      employee: currentUser?.name || "Employee",
      avatar: currentUser?.avatar || {
        initials: "EM",
        bgColor: "bg-indigo-600",
      },
      leaveType: v.leaveType,
      startDate: v.startDate,
      endDate: v.endDate,
      submitted: formatShortDate(todayISO()),
      status: "Pending",
      reason: v.reason.trim(),
    });
    onClose();
  });

  return (
    <FormModal
      title="Request leave"
      description="Your manager will review the request."
      onClose={onClose}
      onSubmit={submit}
      submitLabel="Submit request"
    >
      <SelectField
        label="Leave type"
        required
        options={LEAVE_TYPES}
        {...form.field("leaveType")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="From"
          required
          type="date"
          {...form.field("startDate")}
        />
        <TextField label="To" required type="date" {...form.field("endDate")} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
        <span>
          Total: <strong className="text-gray-900">{days} working days</strong>
        </span>
        <span>
          Remaining after request:{" "}
          <strong className="text-brand-fg">
            {left === Infinity ? "No limit" : `${Math.max(0, left - days)} days`}
          </strong>
        </span>
      </div>

      <TextAreaField
        label="Reason"
        required
        placeholder="Family event in Alexandria."
        {...form.field("reason")}
      />

    </FormModal>
  );
};

export default RequestLeaveModal;
