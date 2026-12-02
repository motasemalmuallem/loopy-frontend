const roleLabels = {
  guest: "زائر",
  user: "مستخدم",
  admin: "مدير",
  delivery_worker: "عامل توصيل",
};

export function normalizeRole(value) {
  const role =
    typeof value === "string" ? value.toLowerCase().replace(/^role_/, "") : "";

  if (role === "admin" || role === "administrator") return "admin";
  if (role === "delivery_worker") return "delivery_worker";
  return role === "user" ? "user" : "guest";
}

export function getRoleLabel(role) {
  return roleLabels[role] ?? roleLabels.guest;
}
