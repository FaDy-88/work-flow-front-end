import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import logo from "../assets/Logo.jpeg";
import ThemeToggle from "../components/ThemeToggle";
import {
  CheckboxField,
  FormError,
  PasswordField,
  TextField,
} from "../components/ui/fields";
import { useAuth } from "../context/AuthContext";
import useForm from "../hooks/useForm";
import { btnPrimary, iconBtnRound } from "../styles/ui";
import { email, required } from "../utils/validation";

const schema = {
  email: [required("Enter your email."), email()],
  password: [required("Enter your password.")],
};

function LogIn() {
  const { login, loading } = useAuth();
  const [info, setInfo] = useState("");
  const form = useForm({
    initialValues: { email: "", password: "", remember: false },
    schema,
  });

  const submit = form.handleSubmit(async ({ email: address, password, remember }) => {
    if (loading) return;
    const result = await login({ email: address, password }, remember);
    if (!result.ok) form.setError("form", result.error);
  });

  function handleForgotPassword() {
    setInfo(
      "Password reset is not available yet. Please contact your administrator.",
    );
  }

  return (
    <main className="relative min-h-screen bg-gray-50 text-gray-900 lg:flex lg:bg-base-100">
      <ThemeToggle className={`${iconBtnRound} absolute right-4 top-4 z-10`} />

      <section className="hidden bg-linear-to-br from-indigo-600 to-indigo-900 p-8 text-white lg:block lg:w-1/2 lg:p-16">
        <div className="flex items-center gap-3 text-2xl font-bold">
          <img src={logo} alt="WorkFlow logo" className="h-9 w-9 rounded-lg" />
          <span>
            Work<span className="text-indigo-200">Flow</span>
          </span>
        </div>

        <h1 className="mt-14 text-4xl font-bold">Plan. Assign. Deliver.</h1>
        <p className="mt-4 max-w-md text-lg text-indigo-100">
          One workspace for projects, tasks, people, and announcements.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <FiCheck aria-hidden="true" />
            </span>
            <p>Projects and tasks in one place</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <FiCheck aria-hidden="true" />
            </span>
            <p>Leave requests in a few clicks</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <FiCheck aria-hidden="true" />
            </span>
            <p>The right screens for your role</p>
          </div>
        </div>

        <div aria-hidden="true" className="relative mt-8 h-64 max-w-md">
          <div className="absolute left-0 top-0 w-60 rounded-xl border border-gray-200 bg-base-100 p-4 text-gray-900">
            <p className="text-sm font-bold">Design landing page</p>
            <p className="mt-1 text-xs text-gray-500">Due Nov 18</p>
            <p className="mt-2 rounded-full bg-orange-100 px-2 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              In Progress
            </p>
          </div>
          <div className="absolute left-8 top-14 w-60 rounded-xl border border-gray-200 bg-base-100 p-4 text-gray-900 sm:left-16">
            <p className="text-sm font-bold">API integration</p>
            <p className="mt-1 text-xs text-gray-500">Due Nov 13</p>
            <p className="mt-2 rounded-full bg-blue-100 px-2 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              To do
            </p>
          </div>
          <div className="absolute left-4 top-28 w-60 rounded-xl border border-gray-200 bg-base-100 p-4 text-gray-900">
            <p className="text-sm font-bold">User testing</p>
            <p className="mt-1 text-xs text-gray-500">Done</p>
            <p className="mt-2 rounded-full bg-green-100 px-2 text-xs font-semibold text-green-700 dark:bg-green-500/15 dark:text-green-300">
              Completed
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 lg:min-h-screen lg:w-1/2 lg:p-12">
        <div className="w-full max-w-md py-10">
          <div className="mb-6 flex items-center gap-3 text-2xl font-bold lg:hidden">
            <img
              src={logo}
              alt="WorkFlow logo"
              className="h-9 w-9 rounded-lg"
            />
            <span>
              Work<span className="text-brand-fg">Flow</span>
            </span>
          </div>
          <h2 className="text-xl font-bold lg:text-3xl">
            Welcome back <span aria-hidden="true">👋</span>
          </h2>
          <p className="mt-8 text-sm text-gray-500 lg:mt-1">
            Log in to continue to your workspace.
          </p>

          <form
            noValidate
            onSubmit={submit}
            onChange={() => setInfo("")}
            className="mt-3 flex flex-col gap-3 lg:mt-5"
          >
            <FormError message={form.errors.form} />
            <fieldset disabled={loading} className="contents">

            <TextField
              label="Email"
              required
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...form.field("email")}
            />
            <PasswordField
              label="Password"
              required
              autoComplete="current-password"
              placeholder="••••••••••"
              {...form.field("password")}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <CheckboxField label="Remember me" {...form.field("remember")} />
              <button
                type="button"
                onClick={handleForgotPassword}
                className="cursor-pointer font-semibold text-brand-fg hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className={`${btnPrimary} mt-1 h-11 w-full lg:mt-5`}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>

            {info && (
              <p role="status" className="text-sm text-brand-fg">
                {info}
              </p>
            )}
            </fieldset>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Don’t have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-brand-fg hover:underline"
            >
              Register
            </Link>
          </p>
          <p className="text-center text-xs text-gray-500">
            Having trouble? Contact your administrator.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LogIn;
