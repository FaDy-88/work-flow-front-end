import { FormModal } from "../ui/Modal";
import { CheckboxField, SelectField, TextAreaField, TextField } from "../ui/fields";
import useForm from "../../hooks/useForm";
import { maxLength, minLength, required } from "../../utils/validation";

const audiences = ["All employees", "Engineering", "Delivery", "Design", "Quality", "IT"];

const schema = {
  title: [
    required("Enter a title."),
    minLength(3, "At least 3 characters."),
    maxLength(150, "Keep the title under 150 characters."),
  ],
  content: [
    required("Write the announcement message."),
    minLength(10, "Add a bit more detail (at least 10 characters)."),
    maxLength(5000, "Keep the message under 5000 characters."),
  ],
};

// Also used by the Admin dashboard: onSave receives the values, then the modal closes.
const CreateAnnouncementModal = ({ isOpen = true, onClose, onSave, initialData }) => {
  const form = useForm({
    initialValues: {
      title: initialData?.title ?? "",
      audience: initialData?.audience ?? "All employees",
      content: initialData?.content ?? "",
      isImportant: Boolean(initialData?.isImportant),
    },
    schema,
  });

  if (!isOpen) return null;

  const submit = form.handleSubmit((values) => {
    const audience = values.audience;
    onSave({
      title: values.title.trim(),
      content: values.content.trim(),
      isImportant: values.isImportant,
      audience,
      department: audience === "All employees" ? "All" : audience,
    });
  });

  return (
    <FormModal
      title={initialData ? "Edit announcement" : "New announcement"}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={initialData ? "Save changes" : "Publish"}
    >
      <TextField label="Title" required placeholder="e.g. Office closed for National Day" {...form.field("title")} />
      <SelectField label="Audience" options={audiences} {...form.field("audience")} />
      <TextAreaField
        label="Message"
        required
        rows={6}
        hint={`${form.values.content.length} / 5000`}
        placeholder="Write your announcement..."
        {...form.field("content")}
      />
      <CheckboxField {...form.field("isImportant")}>
        <span className="font-semibold text-gray-900">Mark as important</span>
        <span className="block text-xs text-gray-500">Shown first, with a red tag</span>
      </CheckboxField>
    </FormModal>
  );
};

export default CreateAnnouncementModal;
