export const siteUrl = "https://ossama-hashim.cv/tools/repo-registry";

export function repositoryPath({ owner, name }) {
  return `/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
}

export function pageMeta(path, title, description, { index = true } = {}) {
  const normalizedPath = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const url = `${siteUrl.replace(/\/$/, "")}${normalizedPath}`;
  return {
    title,
    description,
    ...(index ? { alternates: { canonical: url } } : {}),
    openGraph: { url, title, description, type: "website", siteName: "RepoSource Registry" },
    twitter: { card: "summary", title, description },
    robots: { index, follow: true },
  };
}
