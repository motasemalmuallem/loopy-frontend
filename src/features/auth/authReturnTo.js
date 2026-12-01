export function getAuthReturnTo(from) {
  const { pathname, search, hash } = from ?? {};
  if (typeof pathname !== "string" || !/^\/(?![/\\])/.test(pathname)) {
    return "/account";
  }

  return { pathname, search, hash };
}
