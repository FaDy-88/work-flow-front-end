export const roleBase = {
  Admin: "/admin",
  Manager: "/manager",
  Employee: "/employee",
};

export const homePath = (role) => `${roleBase[role] ?? ""}/dashboard`;

export const roleFromPath = (pathname) => {
  const first = `/${pathname.split("/")[1]}`;
  return (
    Object.keys(roleBase).find((role) => roleBase[role] === first) ?? "Employee"
  );
};
