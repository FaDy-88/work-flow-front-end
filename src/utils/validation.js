import { todayISO } from "./dateText";

const isBlank = (v) =>
  v == null || v === false || (typeof v === "string" && v.trim() === "");

export const required =
  (message = "This field is required.") =>
  (v) =>
    isBlank(v) ? message : "";

export const email =
  (message = "Enter a valid email address.") =>
  (v) =>
    isBlank(v) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim())
      ? ""
      : message;

export const minLength = (n, message) => (v) =>
  isBlank(v) || String(v).trim().length >= n
    ? ""
    : (message ?? `Use at least ${n} characters.`);

export const maxLength = (n, message) => (v) =>
  String(v ?? "").length <= n
    ? ""
    : (message ?? `Use ${n} characters or fewer.`);

export const phone =
  (message = "Enter a valid phone number.") =>
  (v) =>
    isBlank(v) || /^\+?[\d\s()-]{7,20}$/.test(String(v).trim()) ? "" : message;

export const letterAndNumber =
  (message = "Use at least one letter and one number.") =>
  (v) =>
    isBlank(v) || (/[A-Za-z]/.test(v) && /\d/.test(v)) ? "" : message;

export const uppercase =
  (message = "Use at least one uppercase letter.") =>
  (v) =>
    isBlank(v) || /[A-Z]/.test(v) ? "" : message;

export const specialCharacter =
  (message = "Use at least one special character, such as @ or !.") =>
  (v) =>
    isBlank(v) || /[!@#$%^&*()_+=[\]{};':"\\|,.<>/?`~-]/.test(v) ? "" : message;

export const matches = (field, message) => (v, values) =>
  v === values[field] ? "" : message;

export const differsFrom = (field, message) => (v, values) =>
  isBlank(v) || v !== values[field] ? "" : message;

export const notBefore = (field, message) => (v, values) =>
  isBlank(v) || isBlank(values[field]) || v >= values[field] ? "" : message;

export function validate(values, schema) {
  const errors = {};
  for (const [field, checks] of Object.entries(schema)) {
    for (const check of checks) {
      const message = check(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}

export const notPast =
  (message = "The date can’t be in the past.", unchanged) =>
  (v) =>
    isBlank(v) || v >= todayISO() || v === unchanged ? "" : message;
