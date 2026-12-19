import { useId, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { fieldBad, fieldBase, fieldOk } from "../../styles/ui";
import DatePicker from "../DatePicker";

const state = (error) => (error ? fieldBad : fieldOk);

const aria = (id, { error, hint, required }) => ({
  "aria-invalid": error ? true : undefined,
  "aria-required": required ? true : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});

function Shell({ id, label, required, error, hint, className = "", children }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-semibold text-gray-900"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-500">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : hint ? (
        <div id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  error,
  hint,
  required,
  className,
  inputClassName = "",
  ...props
}) {
  const id = useId();
  return (
    <Shell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <input
        id={id}
        {...aria(id, { error, hint, required })}
        className={`${fieldBase} ${state(error)} text-gray-900 ${inputClassName}`}
        {...props}
      />
    </Shell>
  );
}

export function PasswordField({
  label,
  error,
  hint,
  required,
  className,
  ...props
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Shell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          {...aria(id, { error, hint, required })}
          className={`${fieldBase} ${state(error)} pr-11 text-gray-900`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-gray-500 transition-colors hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        >
          {visible ? (
            <FiEyeOff aria-hidden="true" />
          ) : (
            <FiEye aria-hidden="true" />
          )}
        </button>
      </div>
    </Shell>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  required,
  className,
  ...props
}) {
  const id = useId();
  return (
    <Shell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <textarea
        id={id}
        rows={3}
        {...aria(id, { error, hint, required })}
        className={`${fieldBase} ${state(error)} resize-none text-gray-900`}
        {...props}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  required,
  className,
  options,
  placeholder,
  ...props
}) {
  const id = useId();
  return (
    <Shell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <div className="relative">
        <select
          id={id}
          {...aria(id, { error, hint, required })}
          className={`${fieldBase} ${state(error)} cursor-pointer appearance-none pr-9 ${
            props.value === "" ? "text-gray-500" : "text-gray-900"
          }`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const { value, label: text } =
              typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={value} value={value} className="text-gray-900">
                {text}
              </option>
            );
          })}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-700"
        >
          ▾
        </span>
      </div>
    </Shell>
  );
}

export function CheckboxField({
  label,
  error,
  className,
  name,
  value,
  onChange,
  onBlur,
  children,
}) {
  const id = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-2 text-sm text-gray-700"
      >
        <input
          id={id}
          type="checkbox"
          name={name}
          checked={Boolean(value)}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
        />
        <span>{children ?? label}</span>
      </label>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
    >
      {message}
    </p>
  );
}

export function DateField({
  label,
  error,
  hint,
  required,
  className,
  openUp = false,
  name,
  value,
  onChange,
  min,
}) {
  const id = useId();
  return (
    <Shell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      className={className}
    >
      <DatePicker
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        hasError={Boolean(error)}
        openUp={openUp}
      />
    </Shell>
  );
}
