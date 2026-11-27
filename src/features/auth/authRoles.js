const roleLabels = {
  guest: "زائر",
  user: "مستخدم",
  admin: "مدير",
};

export function normalizeRole(value) {
  const role =
    typeof value === "string" ? value.toLowerCase().replace(/^role_/, "") : "";

  if (role === "admin" || role === "administrator") return "admin";
  if (role === "guest") return "guest";
  return "user";
}

export function getRoleLabel(role) {
  return roleLabels[role] ?? roleLabels.guest;
}
