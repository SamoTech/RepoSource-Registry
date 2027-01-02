// Support the public mount, local development and direct Pages previews.
const defaultBase =
  (typeof process !== "undefined" &&
    (process.env?.NEXT_PUBLIC_HUB_BASE_PATH ?? process.env?.HUB_BASE_PATH)) ??
  "/tools/repo-registry";
const prefix = defaultBase || "/tools/repo-registry";

export function hubPath(
  path,
  pathname = typeof window === "undefined"
    ? defaultBase
    : window.location.pathname,
) {
  return (pathname === prefix || pathname.startsWith(prefix + "/")) &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    path !== prefix &&
    !path.startsWith(prefix + "/")
    ? prefix + path
    : path;
}
