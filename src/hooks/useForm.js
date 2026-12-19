import { useState } from "react";
import { validate } from "../utils/validation";

export default function useForm({ initialValues, schema = {} }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const checkOne = (name, nextValues) =>
    validate(nextValues, { [name]: schema[name] ?? [] })[name] ?? "";

  const setValue = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (submitted) setErrors(validate(next, schema));
    else if (errors[name])
      setErrors((prev) => ({ ...prev, [name]: checkOne(name, next) }));
  };

  const onChange = (e) => {
    const { name, type, checked, value } = e.target;
    setValue(name, type === "checkbox" ? checked : value);
  };

  const onBlur = (e) => {
    const { name } = e.target;
    if (!schema[name]) return;
    setErrors((prev) => ({ ...prev, [name]: checkOne(name, values) }));
  };

  const handleSubmit =
    (onValid, activeSchema = schema) =>
    (e) => {
      e.preventDefault();
      setSubmitted(true);
      const found = validate(values, activeSchema);
      setErrors(found);

      const first = Object.keys(found)[0];
      if (first) {
        const formEl = e.currentTarget.form ?? e.currentTarget;
        const el = formEl.elements?.namedItem(first);
        (el?.focus ? el : el?.[0])?.focus();
        return undefined;
      }
      return onValid(values);
    };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange,
    onBlur,
  });

  const fill = (patch) => {
    setValues((prev) => ({ ...prev, ...patch }));
    setErrors({});
  };

  const setError = (name, message) =>
    setErrors((prev) => ({ ...prev, [name]: message }));

  const reset = (next = initialValues) => {
    setValues(next);
    setErrors({});
    setSubmitted(false);
  };

  return {
    values,
    errors,
    field,
    handleSubmit,
    setValue,
    fill,
    setError,
    reset,
  };
}
