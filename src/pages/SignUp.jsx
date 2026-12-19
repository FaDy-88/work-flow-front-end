import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiPlus, FiUser } from "react-icons/fi";
import ThemeToggle from "../components/ThemeToggle";
import PasswordChecklist from "../components/ui/PasswordChecklist";
import {
  CheckboxField,
  FormError,
  PasswordField,
  SelectField,
  TextField,
} from "../components/ui/fields";
import { useAuth } from "../context/AuthContext";
import useForm from "../hooks/useForm";
import usePhoto from "../hooks/usePhoto";
import { btnOutline, btnPrimary, iconBtnRound } from "../styles/ui";
import {
  email,
  letterAndNumber,
  uppercase,
  specialCharacter,
  matches,
  minLength,
  required,
} from "../utils/validation";

const departments = [
  { value: "Delivery", label: "Delivery" },
  { value: "Development", label: "Development" },
  { value: "Design", label: "Design" },
  { value: "Marketing", label: "Marketing" },
  { value: "Human Resources", label: "Human Resources" },
];

const steps = [
  "Create your account",
  "Add a profile photo",
  "Start working on your tasks",
];

const schema = {
  name: [
    required("Enter your full name."),
    minLength(2, "Your name is too short."),
  ],
  email: [required("Enter your email."), email()],
  jobTitle: [required("Enter your job title.")],
  department: [required("Choose your department.")],
  password: [
    required("Choose a password."),
    minLength(8, "Use at least 8 characters."),
    letterAndNumber(),
    uppercase(),
    specialCharacter(),
  ],
  confirmPassword: [
    required("Confirm your password."),
    matches("password", "Passwords do not match."),
  ],
  terms: [required("You need to accept the Terms to continue.")],
};

function SignUp() {
  const { signup, loading } = useAuth();
  const [message, setMessage] = useState("");
  const photo = usePhoto();
  const form = useForm({
    initialValues: {
      name: "",
      email: "",
      jobTitle: "",
      department: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
    schema,
  });

  const submit = form.handleSubmit(async (values) => {
    if (loading) return;
    setMessage("");
    const result = await signup(values, photo.photo?.file);
    if (!result.ok) {
      form.setError(result.field ?? "form", result.error);
      return;
    }
    form.reset();
    photo.clear();
    setMessage(result.message);
  });

  return (
    <main className="relative min-h-screen bg-gray-50 font-sans text-gray-900 lg:flex lg:bg-base-100">
      <ThemeToggle className={`${iconBtnRound} absolute right-4 top-4 z-10`} />

      <section className="hidden bg-linear-to-br from-indigo-600 to-indigo-900 p-8 text-white lg:block lg:w-1/2 lg:p-16">
        <h1 className="text-4xl font-bold">Join your team on WorkFlow</h1>
        <p className="mt-5 text-lg text-indigo-100">
          Set up your account in three quick steps.
        </p>
        <div className="mt-8 flex flex-col gap-4 text-lg">
          {steps.map((step) => (
            <div key={step} className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <FiCheck aria-hidden="true" />
              </span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="p-6 lg:w-1/2 lg:p-12">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-xl font-bold lg:text-3xl">
            Create <span className="hidden lg:inline">your </span>account
          </h2>
          <p className="mt-1 hidden text-gray-500 lg:block">
            Join your team on WorkFlow in a minute.
          </p>

          <div className="mt-4 flex flex-col gap-6 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-indigo-300 bg-indigo-50">
              {photo.photo ? (
                <img
                  src={photo.photo.url}
                  alt="Selected profile"
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <FiUser aria-hidden="true" className="text-5xl text-brand-fg" />
              )}
              <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-4 border-base-100 bg-indigo-600 text-white">
                <FiPlus aria-hidden="true" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold">
                Profile photo{" "}
                <span className="font-normal text-gray-500">(optional)</span>
              </p>
              <p className="mt-1 text-sm text-gray-500">
                PNG or JPG, up to 2 MB. Square photos look best.
              </p>
              <label className="relative mt-4 inline-flex">
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  disabled={loading}
                  aria-label="Upload profile photo"
                  className="peer sr-only"
                  onChange={(e) => {
                    photo.select(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <span
                  className={`${btnOutline} cursor-pointer px-4 py-2.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand`}
                >
                  <FiPlus aria-hidden="true" />
                  Upload photo
                </span>
              </label>
              {photo.error && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                  {photo.error}
                </p>
              )}
              {photo.photo && (
                <p className="mt-2 break-all text-sm text-gray-600">
                  {photo.photo.file.name}
                </p>
              )}
            </div>
          </div>

          <form noValidate onSubmit={submit} className="mt-4 space-y-4">
            <FormError message={form.errors.form} />
            {message && <p role="status" className="text-sm text-green-600">{message}</p>}
            <fieldset disabled={loading} className="contents">

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="Full name"
                required
                autoComplete="name"
                placeholder="Rana Fathy"
                {...form.field("name")}
              />
              <TextField
                label="Email"
                required
                type="email"
                autoComplete="email"
                placeholder="rana.fathy@company.com"
                {...form.field("email")}
              />
              <TextField
                label="Job title"
                required
                autoComplete="organization-title"
                placeholder="Product Owner"
                {...form.field("jobTitle")}
              />
              <SelectField
                label="Department"
                required
                placeholder="Select your department"
                options={departments}
                {...form.field("department")}
              />
              <PasswordField
                label="Password"
                required
                autoComplete="new-password"
                placeholder="••••••••••"
                hint={<PasswordChecklist value={form.values.password} />}
                {...form.field("password")}
              />
              <PasswordField
                label="Confirm password"
                required
                autoComplete="new-password"
                placeholder="••••••••••"
                {...form.field("confirmPassword")}
              />
            </div>

            <p className="rounded-lg border border-brand-border bg-brand-soft px-3 py-2 text-sm leading-6 text-indigo-800 dark:text-indigo-200">
              New accounts start as <strong>Employee</strong>. An Admin can
              change the role later.
            </p>

            <CheckboxField {...form.field("terms")}>
              I agree to the Terms and Privacy Policy
            </CheckboxField>

            <button type="submit" className={`${btnPrimary} h-12 w-full`}>
              {loading ? "Creating account..." : "Create account"}
            </button>
            </fieldset>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-brand-fg hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignUp;
