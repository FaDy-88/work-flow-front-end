import { FiCheck, FiCircle } from "react-icons/fi";

const checks = [
  { label: "At least 8 characters", test: (v) => v.trim().length >= 8 },
  {
    label: "A letter and a number",
    test: (v) => /[A-Za-z]/.test(v) && /\d/.test(v),
  },
  { label: "An uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { label: "A special character (for example @ or !)", test: (v) => /[!@#$%^&*()_+=[\]{};':"\\|,.<>/?`~-]/.test(v) },
];

function PasswordChecklist({ value = "" }) {
  return (
    <ul className="space-y-1" aria-label="Password requirements">
      {checks.map(({ label, test }) => {
        const ok = test(value);
        return (
          <li
            key={label}
            className={`flex items-center gap-1.5 ${
              ok ? "text-green-600 dark:text-green-400" : "text-gray-500"
            }`}
          >
            {ok ? (
              <FiCheck aria-hidden="true" />
            ) : (
              <FiCircle aria-hidden="true" />
            )}
            <span>{label}</span>
            <span className="sr-only">{ok ? "(met)" : "(not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default PasswordChecklist;
