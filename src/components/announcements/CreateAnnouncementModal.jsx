import { useState } from "react";
import {
  FiBold,
  FiItalic,
  FiLink,
  FiList,
  FiUnderline,
  FiUploadCloud,
} from "react-icons/fi";
import { FormModal } from "../ui/Modal";
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "../ui/fields";
import useForm from "../../hooks/useForm";
import { btnOutline } from "../../styles/ui";
import { maxLength, minLength, required } from "../../utils/validation";

const schema = {
  title: [
    required("Enter a title."),
    maxLength(100, "Keep the title under 100 characters."),
  ],
  content: [
    required("Write the announcement message."),
    minLength(10, "Add a bit more detail (at least 10 characters)."),
  ],
};

const draftSchema = { title: schema.title };
const toolbarIcons = [
  { icon: FiBold, label: "Bold" },
  { icon: FiItalic, label: "Italic" },
  { icon: FiUnderline, label: "Underline" },
  { icon: FiList, label: "List" },
  { icon: FiLink, label: "Link" },
];

const CreateAnnouncementModal = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  currentUser,
}) => {
  const [fileName, setFileName] = useState(initialData?.attachment || "");
  const [fileError, setFileError] = useState("");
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

  const save = (status) => (values) => {
    const content = values.content.trim();
    onSave({
      id: initialData?.id || Date.now(),
      title: values.title.trim(),
      audience: values.audience,
      category: values.audience === "All employees" ? "HR" : values.audience,
      author: currentUser?.name || "Nour Hassan",
      avatar: currentUser?.avatar || {
        initials: "NH",
        bgColor: "bg-indigo-600",
      },
      date: "Today",
      fullDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      excerpt: content.slice(0, 110) + (content.length > 110 ? "..." : ""),
      content,
      isImportant: values.isImportant,
      attachment: fileName,
      status,
    });
    onClose();
  };

  const pickFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileError("The file must be smaller than 5 MB.");
      return;
    }
    setFileError("");
    setFileName(file.name);
  };

  const { title, content, isImportant } = form.values;

  return (
    <FormModal
      title={initialData ? "Edit announcement" : "New announcement"}
      size="xl"
      onClose={onClose}
      onSubmit={form.handleSubmit(save("published"))}
      submitLabel={initialData ? "Save Changes" : "Publish"}
      extraActions={
        <button
          type="button"
          onClick={form.handleSubmit(save("draft"), draftSchema)}
          className={`${btnOutline} px-4 py-2.5`}
        >
          Save Draft
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <TextField
            label="Title"
            required
            placeholder="e.g. Office closed for National Day"
            {...form.field("title")}
          />
          <SelectField
            label="Audience"
            options={["All employees", "Engineering", "Design", "Management"]}
            {...form.field("audience")}
          />

          <div>
            <div className="mb-1.5 flex gap-1 text-gray-500">
              {toolbarIcons.map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="cursor-pointer rounded p-1.5 transition-colors hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <TextAreaField
              label="Message"
              required
              rows={5}
              placeholder="Write your announcement message here..."
              {...form.field("content")}
            />
          </div>

          <CheckboxField {...form.field("isImportant")}>
            <span className="font-semibold text-gray-900">
              Mark as important
            </span>
            <span className="block text-xs text-gray-500">
              Shown at the top with a red tag
            </span>
          </CheckboxField>

          <div>
            <label className="relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 p-4 text-center transition-colors hover:border-brand has-focus-visible:outline-2 has-focus-visible:outline-brand">
              <FiUploadCloud className="h-5 w-5 text-gray-400" />
              <span className="mt-1.5 text-sm text-gray-600">
                {fileName || "Drag files here or browse"}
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
        </div>

        <div className="lg:col-span-5">
          <p className="mb-2 text-sm font-medium text-gray-500">Preview</p>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-base-100 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {currentUser?.avatar?.initials || "NH"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="truncate text-sm font-semibold text-gray-900">
                    {title || "Announcement title"}
                  </h4>
                  {isImportant && (
                    <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-500/15 dark:text-red-300">
                      Important
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-500">
                  By {currentUser?.name || "Nour Hassan"} · Today
                </p>
                <p className="mt-2.5 line-clamp-4 text-xs leading-relaxed text-gray-600">
                  {content ||
                    "Your announcement preview will appear here as you type..."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FormModal>
  );
};

export default CreateAnnouncementModal;
