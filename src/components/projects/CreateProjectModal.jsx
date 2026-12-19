import { useState } from "react";
import { FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import { FormModal } from "../ui/Modal";
import { DateField, SelectField, TextAreaField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { api } from "../../services/api";
import { todayISO } from "../../utils/dateText";
import { getInitials } from "../../utils/initials";
import {
  minLength,
  notBefore,
  notPast,
  required,
} from "../../utils/validation";

const avatarColors = [
  "bg-indigo-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-pink-500",
  "bg-violet-500",
  "bg-indigo-600",
];

const notPastWithoutStart = (v, values) =>
  values.startDate ? "" : notPast("Due date can’t be in the past.")(v);

const schema = {
  name: [
    required("Give your project a name."),
    minLength(3, "Project name must be at least 3 characters."),
  ],
  manager: [required("Choose a project manager.")],
  dueDate: [
    required("Pick a due date."),
    notBefore("startDate", "Due date can’t be before the start date."),
    notPastWithoutStart,
  ],
};

function MemberAvatar({ name = "" }) {
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const color = avatarColors[hash % avatarColors.length];
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${color}`}
    >
      {getInitials(name)}
    </span>
  );
}

function CreateProjectModal({ onClose, onSave, users = [] }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const normalizedUsers = users.map((u) => ({
    id: u.id || u._id,
    name: u.name,
  }));

  const form = useForm({
    initialValues: {
      name: "",
      manager: normalizedUsers[0]?.name || "",
      startDate: "",
      dueDate: "",
      status: "Active",
      priority: "Medium",
      description: "",
    },
    schema,
  });

  const selected = normalizedUsers.filter((m) => selectedIds.includes(m.id));
  const available = normalizedUsers.filter((m) => !selectedIds.includes(m.id));

  const submit = form.handleSubmit(async (v) => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const managerObj = normalizedUsers.find((u) => u.name === v.manager);
      const memberIds = [
        ...new Set([managerObj?.id, ...selectedIds].filter(Boolean)),
      ];

      const payload = {
        name: v.name.trim(),
        ...(v.description.trim() ? { description: v.description.trim() } : {}),
        status: v.status,
        priority: v.priority,
        ...(managerObj?.id ? { manager: managerObj.id } : {}),
        ...(memberIds.length ? { members: memberIds } : {}),
        ...(v.startDate ? { startDate: v.startDate } : {}),
        ...(v.dueDate ? { dueDate: v.dueDate } : {}),
      };

      const res = await api.post("/projects", payload);
      onSave?.(res?.data || res);
      onClose();
    } catch (err) {
      Swal.fire(
        "Couldn't create project",
        err.message || "Please check the fields and try again.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <FormModal
      title="Create new project"
      description="Fill in the details below. You can edit them later."
      size="lg"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={submitting ? "Creating..." : "Create Project"}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Project name"
          required
          placeholder="e.g. Mobile App v2"
          {...form.field("name")}
        />
        <SelectField
          label="Project manager"
          required
          options={normalizedUsers.map((m) => m.name)}
          {...form.field("manager")}
        />
        <DateField label="Start date" {...form.field("startDate")} />
        <DateField
          label="Due date"
          required
          min={form.values.startDate || todayISO()}
          {...form.field("dueDate")}
        />
        <SelectField
          label="Status"
          options={["Active", "On Hold", "Completed"]}
          {...form.field("status")}
        />
        <SelectField
          label="Priority"
          options={["Low", "Medium", "High", "Urgent"]}
          {...form.field("priority")}
        />
        <TextAreaField
          className="sm:col-span-2"
          label="Description"
          placeholder="What is this project about?"
          {...form.field("description")}
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-gray-900">
          Team members
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {selected.map((member) => (
            <span
              key={member.id}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-base-100 py-1 pl-1.5 pr-2.5 text-sm text-gray-800"
            >
              <MemberAvatar name={member.name} />
              {member.name}
              <button
                type="button"
                aria-label={`Remove ${member.name}`}
                onClick={() =>
                  setSelectedIds((prev) => prev.filter((id) => id !== member.id))
                }
                className="cursor-pointer text-gray-500 transition-colors hover:text-red-500"
              >
                <FiX size={14} strokeWidth={3} />
              </button>
            </span>
          ))}

          {available.length > 0 && (
            <button
              type="button"
              aria-expanded={showPicker}
              onClick={() => setShowPicker((prev) => !prev)}
              className="cursor-pointer rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-sm font-medium text-brand-fg transition-colors hover:border-brand hover:bg-brand-soft-hover active:bg-brand-soft-hover"
            >
              + Add member
            </button>
          )}
        </div>

        {showPicker && available.length > 0 && (
          <ul className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-gray-200 bg-base-100 p-1">
            {available.map((member) => (
              <li key={member.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds((prev) => [...prev, member.id]);
                    setShowPicker(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-gray-900 transition-colors hover:bg-brand-soft hover:text-brand-fg"
                >
                  <MemberAvatar name={member.name} />
                  {member.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </FormModal>
  );
}

export default CreateProjectModal;