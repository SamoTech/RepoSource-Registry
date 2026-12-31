// Support the public mount, local development and direct Pages previews.
const prefix = "/tools/repo-registry";
export function hubPath(path, pathname = typeof window === "undefined" ? "" : window.location.pathname) {
  return (pathname === prefix || pathname.startsWith(prefix + "/")) && path.startsWith("/") &&
    !path.startsWith("//") && path !== prefix && !path.startsWith(prefix + "/") ? prefix + path : path;
}
