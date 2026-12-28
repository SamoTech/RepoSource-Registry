export const siteUrl = "https://repo-source-registry.vercel.app";

export function repositoryPath({ owner, name }) {
  return `/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
}

export function pageMeta(path, title, description, { index = true } = {}) {
  const url = new URL(path, siteUrl).href;
  return {
    title,
    description,
    ...(index ? { alternates: { canonical: url } } : {}),
    openGraph: { url, title, description, type: "website", siteName: "RepoSource Registry" },
    twitter: { card: "summary", title, description },
    robots: { index, follow: true },
  };
}
