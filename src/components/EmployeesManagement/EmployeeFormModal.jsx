import { FormModal } from "../ui/Modal";
import { SelectField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { btnOutline } from "../../styles/ui";
import { formatLongDate, toISODate, todayISO } from "../../utils/dateText";
import { getInitials } from "../../utils/initials";
import { email, phone, required } from "../../utils/validation";
import { createId } from "../../utils/id";

const DEPARTMENTS = ["Engineering", "Delivery", "Design", "Quality", "IT"];
const ROLES = ["Employee", "Manager", "Admin"];
const STATUSES = ["Active", "On Leave", "Inactive"];
const AVATAR_COLORS = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-pink-600",
  "bg-amber-600",
  "bg-sky-600",
];

const schema = {
  name: [required("Enter the employee’s full name.")],
  email: [required("Enter the employee’s email."), email()],
  phone: [phone()],
  startDate: [required("Pick a start date.")],
};

const EmployeeFormModal = ({
  isOpen,
  mode = "add",
  initialEmployee = null,
  onClose,
  onSave,
  onDeactivate,
}) => {
  const isEdit = mode === "edit" && Boolean(initialEmployee);
  const form = useForm({
    initialValues: {
      name: initialEmployee?.name ?? "",
      email: initialEmployee?.email ?? "",
      jobTitle: initialEmployee?.jobTitle ?? "",
      department: initialEmployee?.department ?? "Delivery",
      role: initialEmployee?.role ?? "Employee",
      status: initialEmployee?.status ?? "Active",
      phone: initialEmployee?.phone ?? "",
      startDate: initialEmployee?.startDate
        ? toISODate(initialEmployee.startDate)
        : todayISO(),
    },
    schema,
  });

  if (!isOpen) return null;

  const submit = form.handleSubmit((v) => {
    const initials = getInitials(v.name);
    onSave({
      id: initialEmployee?.id || createId(),
      name: v.name.trim(),
      email: v.email.trim(),
      jobTitle: v.jobTitle.trim() || "Team Member",
      department: v.department,
      role: v.role,
      status: v.status,
      phone: v.phone.trim(),
      startDate: formatLongDate(v.startDate),
      avatar: {
        initials,
        bgColor:
          initialEmployee?.avatar?.bgColor ||
          AVATAR_COLORS[initials.charCodeAt(0) % AVATAR_COLORS.length],
      },
    });
    onClose();
  });

  const canDeactivate =
    isEdit && form.values.status !== "Inactive" && onDeactivate;

  return (
    <FormModal
      title={isEdit ? "Edit employee" : "Add employee"}
      description={
        isEdit
          ? initialEmployee.name
          : "The employee will receive an email to set up their password."
      }
      size="lg"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={isEdit ? "Save changes" : "Add Employee"}
      footerStart={
        canDeactivate && (
          <button
            type="button"
            onClick={() => {
              onDeactivate(initialEmployee);
              onClose();
            }}
            className={`${btnOutline} px-4 py-2.5 text-red-600 hover:border-red-400 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/15`}
          >
            Deactivate
          </button>
        )
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Full name"
          required
          placeholder="Rana Fathy"
          {...form.field("name")}
        />
        <TextField
          label="Email"
          required
          type="email"
          placeholder="rana.fathy@company.com"
          {...form.field("email")}
        />
        <TextField
          label="Job title"
          placeholder="Product Owner"
          {...form.field("jobTitle")}
        />
        <SelectField
          label="Department"
          options={DEPARTMENTS}
          {...form.field("department")}
        />
        <SelectField label="Role" options={ROLES} {...form.field("role")} />
        {isEdit && (
          <SelectField
            label="Status"
            options={STATUSES}
            {...form.field("status")}
          />
        )}
        <TextField
          label="Phone"
          type="tel"
          placeholder="+20 100 000 0000"
          {...form.field("phone")}
        />
        <TextField
          label="Start date"
          required
          type="date"
          {...form.field("startDate")}
        />
      </div>
    </FormModal>
  );
};

export default EmployeeFormModal;
