import { useState } from "react";
import { FormError, SelectField, TextField } from "../../components/ui/fields";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import useForm from "../../hooks/useForm";
import usePhoto from "../../hooks/usePhoto";
import { btnOutline, btnPrimary } from "../../styles/ui";
import {
  email,
  maxLength,
  minLength,
  phone,
  required,
} from "../../utils/validation";

const schema = {
  name: [
    required("Enter your full name."),
    minLength(2, "Your name is too short."),
    maxLength(60),
  ],
  email: [required("Enter your email."), email()],
  phone: [phone()],
};

const card =
  "rounded-xl border border-gray-200 bg-base-100 p-5 shadow-sm sm:p-6";

function ProfileSettings() {
  const { user, updateUser, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const photo = usePhoto();
  const [saved, setSaved] = useState(false);

  const form = useForm({
    initialValues: {
      name: user.name,
      jobTitle: user.jobTitle ?? "",
      email: user.email,
      phone: user.phone ?? "",
      language: user.language ?? "English",
      timeZone: user.timeZone ?? "Africa/Cairo",
      appearance: user.appearance ?? theme,
    },
    schema,
  });

  const submit = form.handleSubmit(async (values) => {
    if (loading) return;
    setSaved(false);
    const result = await updateUser({
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      jobTitle: values.jobTitle.trim(),
      phone: values.phone.trim(),
    }, photo.photo?.file);
    if (!result.ok) {
      form.setError(result.field ?? "form", result.error);
      return;
    }
    form.reset({ ...values, name: result.user.name, email: result.user.email });
    photo.clear();
    setTheme(values.appearance);
    setSaved(true);
  });

  return (
    <form
      noValidate
      onSubmit={submit}
      onChange={() => setSaved(false)}
      className={card}
    >
      <fieldset disabled={loading} className="min-w-0">
      <p className="text-sm text-gray-500">
        This is how you appear to your team.
      </p>

      <div className="mt-5 flex items-center gap-4">
        {photo.photo || user.avatar.url ? (
          <img
            src={photo.photo ? photo.photo.url : user.avatar.url}
            alt="Profile photo"
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white ${user.avatar.bgColor}`}
          >
            {user.avatar.initials}
          </span>
        )}
        <div>
          <label className="relative inline-flex">
            <input
              type="file"
              accept="image/png,image/jpeg"
              aria-label="Change photo"
              className="peer sr-only"
              onChange={(e) => {
                photo.select(e.target.files?.[0]);
                setSaved(false);
                e.target.value = "";
              }}
            />
            <span
              className={`${btnOutline} cursor-pointer px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand`}
            >
              Change photo
            </span>
          </label>
          <p className="mt-1 text-xs text-gray-500">
            PNG or JPG, up to 2 MB.
          </p>
          {photo.error && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {photo.error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <FormError message={form.errors.form} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Full name"
            required
            autoComplete="name"
            {...form.field("name")}
          />
          <TextField
            label="Job title"
            autoComplete="organization-title"
            {...form.field("jobTitle")}
          />
          <TextField
            label="Email"
            required
            type="email"
            autoComplete="email"
            {...form.field("email")}
          />
          <TextField
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="+20 100 000 0000"
            {...form.field("phone")}
          />
          <SelectField
            label="Language"
            options={["English", "Arabic"]}
            {...form.field("language")}
          />
          <SelectField
            label="Time zone"
            options={[
              { value: "Africa/Cairo", label: "Cairo" },
              { value: "UTC", label: "UTC" },
            ]}
            {...form.field("timeZone")}
          />
          <SelectField
            label="Appearance"
            options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
            {...form.field("appearance")}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" className={`${btnPrimary} px-4 py-2.5`}>
          {loading ? "Saving..." : "Save changes"}
        </button>
        <button type="button" className={`${btnOutline} px-4 py-2.5`} onClick={() => {
          form.reset({ name: user.name, email: user.email, jobTitle: user.jobTitle ?? "", phone: user.phone ?? "", language: user.language ?? "English", timeZone: user.timeZone ?? "Africa/Cairo", appearance: user.appearance ?? theme });
          photo.clear();
          setSaved(false);
        }}>Cancel</button>
        {saved && (
          <p
            role="status"
            className="text-sm font-medium text-green-600 dark:text-green-400"
          >
            Changes saved.
          </p>
        )}
      </div>
      </fieldset>
    </form>
  );
}

export default ProfileSettings;
