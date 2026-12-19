import { useState } from "react";
import Swal from "sweetalert2";
import { FormModal } from "../ui/Modal";
import { DateField, SelectField, TextAreaField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { api } from "../../services/api";
import { todayISO } from "../../utils/dateText";
import { minLength, notPast, required } from "../../utils/validation";

const EditProjectModal = ({ project, users = [], onClose, onSave }) => {
  const [submitting, setSubmitting] = useState(false);

  const normalizedUsers = users.map((u) => ({
    id: u.id || u._id,
    name: u.name,
  }));

  const managerOptions = [
    ...new Set(
      [project.manager, ...normalizedUsers.map((u) => u.name)].filter(Boolean)
    ),
  ];

  const form = useForm({
    initialValues: {
      name: project.name ?? "",
      description: project.description ?? "",
      status: project.status || "Active",
      manager: project.manager ?? managerOptions[0] ?? "",
      dueDate: project.dueDate ?? "",
    },
    schema: {
      name: [
        required("Give your project a name."),
        minLength(3, "Project name must be at least 3 characters."),
      ],
      manager: [required("Choose a project manager.")],
      dueDate: [
        required("Pick a due date."),
        notPast("Due date can’t be in the past.", project.dueDate),
      ],
    },
  });

  const submit = form.handleSubmit(async (values) => {
    if (submitting) return;
    try {
      setSubmitting(true);

      const managerObj = normalizedUsers.find((u) => u.name === values.manager);
      const managerId = managerObj?.id || project.managerId;

      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        status: values.status,
        ...(managerId ? { manager: managerId } : {}),
        dueDate: values.dueDate,
      };

      const res = await api.put(`/projects/${project.id}`, payload);
      onSave(res?.data || res);
      onClose();
    } catch (err) {
      Swal.fire(
        "Couldn't update project",
        err.message || "Please check the fields and try again.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <FormModal
      title="Edit Project"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={submitting ? "Saving..." : "Save changes"}
    >
      <TextField label="Project name" required {...form.field("name")} />
      <TextAreaField label="Description" {...form.field("description")} />
      <SelectField
        label="Status"
        options={["Active", "On Hold", "Completed"]}
        {...form.field("status")}
      />
      <SelectField
        label="Manager"
        required
        options={managerOptions}
        {...form.field("manager")}
      />
      <DateField
        label="Due date"
        required
        openUp
        min={todayISO()}
        {...form.field("dueDate")}
      />
    </FormModal>
  );
};

export default EditProjectModal;