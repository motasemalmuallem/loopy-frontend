import { paths } from "@/app/router/paths.js";
import { normalizeRole } from "./authRoles.js";

const guestPaths = new Set([
  paths.login,
  paths.signIn,
  paths.register,
  paths.forgotPassword,
  paths.resetPassword,
  paths.verifyOtp,
]);
const adminPaths = [
  paths.admin,
  paths.dashboard,
  paths.accountAdmin,
  ...(paths.dashboardUi ? [paths.dashboardUi] : []),
];

export function getAuthReturnTo(from, role) {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === "admin") return paths.admin;
  const fallback =
    normalizedRole === "delivery_worker" ? paths.delivery : paths.account;
  if (
    typeof from === "string" &&
    /^\/(?![/\\])/.test(from) &&
    !from.includes("\\")
  ) {
    const parsed = new URL(from, "https://loopie.example");
    from = {
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
    };
  }
  const { pathname, search, hash } = from ?? {};
  if (
    typeof pathname !== "string" ||
    !/^\/(?![/\\])/.test(pathname) ||
    pathname.includes("\\") ||
    guestPaths.has(pathname.replace(/\/+$/, "").toLowerCase())
  ) {
    return fallback;
  }

  const target = pathname.toLowerCase();
  if (
    adminPaths.some(
      (path) => target === path || target.startsWith(path + "/"),
    ) ||
    (normalizedRole !== "delivery_worker" &&
      (target === paths.delivery || target.startsWith(paths.delivery + "/")))
  ) {
    return fallback;
  }

  return { pathname, search, hash };
}
