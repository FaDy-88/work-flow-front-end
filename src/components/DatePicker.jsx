import { useState, useRef, useEffect } from "react";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const parseDate = (str) => {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const toISO = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDisplay = (str) => {
  const date = parseDate(str);
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

function DatePicker({
  id,
  name,
  value,
  onChange,
  min,
  hasError = false,
  placeholder = "Select date",
  openUp = false,
}) {
  const [open, setOpen] = useState(false);
  const initialDate = parseDate(value) || parseDate(min) || new Date();
  const [viewDate, setViewDate] = useState(
    new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOpen = () => {
    if (!open) {
      const target = parseDate(value) || parseDate(min) || new Date();
      setViewDate(new Date(target.getFullYear(), target.getMonth(), 1));
    }
    setOpen((prev) => !prev);
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayISO = toISO(new Date());

  const selectDate = (day) => {
    const picked = toISO(new Date(year, month, day));
    if (min && picked < min) return;
    onChange({ target: { name, value: picked } });
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        name={name}
        type="button"
        onClick={toggleOpen}
        className={`flex w-full items-center justify-between rounded-lg border bg-base-100 px-3 py-2.5 text-left text-sm transition-colors focus:outline-none ${
          hasError
            ? "border-red-300 focus:border-red-400"
            : "border-gray-300 hover:border-gray-400 focus:border-indigo-500"
        }`}
      >
        <span className={value ? "text-gray-900" : "text-gray-400"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <FiCalendar className="h-4 w-4 shrink-0 text-gray-400" />
      </button>

      {open && (
        <div
          className={`absolute left-0 z-50 w-64 rounded-xl border border-gray-200 bg-base-100 p-3 shadow-lg ${
            openUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
            >
              <FiChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-sm font-semibold text-gray-800">
              {viewDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>

            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100"
            >
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-gray-400">
            {DAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const iso = toISO(new Date(year, month, day));
              const isDisabled = Boolean(min && iso < min);
              const isSelected = value === iso;
              const isToday = todayISO === iso;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => selectDate(day)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    isDisabled
                      ? "cursor-not-allowed text-gray-300"
                      : isSelected
                        ? "bg-indigo-600 font-semibold text-white"
                        : isToday
                          ? "border border-indigo-200 font-semibold text-indigo-600 hover:bg-indigo-50"
                          : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default DatePicker;
