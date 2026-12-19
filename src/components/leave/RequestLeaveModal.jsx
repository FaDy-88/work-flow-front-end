import { useState } from "react";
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

const LEAVE_BALANCES = {
  "Annual leave": { remaining: 14, total: 21 },
  "Sick leave": { remaining: 8, total: 10 },
  Emergency: { remaining: 2, total: 3 },
};

const withinBalance = (value, values) => {
  const days = countWorkingDays(values.startDate, value);
  const left = LEAVE_BALANCES[values.leaveType]?.remaining ?? 0;
  return days > left
    ? `You asked for ${days} days, but only ${left} are left.`
    : "";
};

const schema = {
  leaveType: [required("Choose a leave type.")],
  startDate: [required("Pick the first day of your leave.")],
  endDate: [
    required("Pick the last day of your leave."),
    notBefore("startDate", "The end date can’t be before the start date."),
    withinBalance,
  ],
  reason: [
    required("Tell your manager why you need this leave."),
    minLength(10, "Add a bit more detail (at least 10 characters)."),
  ],
};

const RequestLeaveModal = ({
  isOpen,
  onClose,
  onSubmitRequest,
  currentUser,
}) => {
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const form = useForm({
    initialValues: {
      leaveType: "Annual leave",
      startDate: "",
      endDate: "",
      reason: "",
    },
    schema,
  });

  if (!isOpen) return null;

  const { leaveType, startDate, endDate } = form.values;
  const days = countWorkingDays(startDate, endDate);
  const left = LEAVE_BALANCES[leaveType]?.remaining ?? 0;

  const submit = form.handleSubmit((v) => {
    onSubmitRequest({
      id: createId(),
      employee: currentUser?.name || "Employee",
      avatar: currentUser?.avatar || {
        initials: "EM",
        bgColor: "bg-indigo-600",
      },
      leaveType: v.leaveType,
      startDate: formatShortDate(v.startDate),
      endDate: formatShortDate(v.endDate),
      submitted: formatShortDate(todayISO()),
      status: "Pending",
      reason: v.reason.trim(),
      attachment: fileName,
    });
    onClose();
  });

  const pickFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileError("The file must be smaller than 5 MB.");
      return;
    }
    setFileError("");
    setFileName(file.name);
  };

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
        options={Object.keys(LEAVE_BALANCES)}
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
            {Math.max(0, left - days)} days
          </strong>
        </span>
      </div>

      <TextAreaField
        label="Reason"
        required
        placeholder="Family event in Alexandria."
        {...form.field("reason")}
      />

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-gray-900">
          Attach a document{" "}
          <span className="font-normal text-gray-500">(optional)</span>
        </span>
        <label className="relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-gray-300 px-4 py-2.5 text-sm text-gray-600 transition-colors hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-brand">
          <span className="truncate">{fileName || "No file selected"}</span>
          <span className="shrink-0 rounded-lg border border-gray-200 bg-base-100 px-2.5 py-1 font-medium text-gray-700">
            Browse
          </span>
          <input
            type="file"
            className="sr-only"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </label>
        {fileError && (
          <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {fileError}
          </p>
        )}
      </div>
    </FormModal>
  );
};

export default RequestLeaveModal;
