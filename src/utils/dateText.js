export const getGreeting = (hour = new Date().getHours()) => {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

export const formatToday = () =>
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const toISODate = (value) => {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

export const todayISO = () => toISODate(new Date());

export const formatShortDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

export const formatLongDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

export const countWorkingDays = (startISO, endISO) => {
  if (!startISO || !endISO || endISO < startISO) return 0;
  const end = new Date(`${endISO}T00:00:00`);
  let days = 0;
  for (
    const d = new Date(`${startISO}T00:00:00`);
    d <= end;
    d.setDate(d.getDate() + 1)
  ) {
    if (![5, 6].includes(d.getDay())) days += 1;
  }
  return days;
};
