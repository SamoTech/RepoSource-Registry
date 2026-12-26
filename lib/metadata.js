export function pageMeta(path, title, description) {
  const url = "https://repo-source-registry.vercel.app" + path;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { url, title, description, type: "website", siteName: "RepoSource Registry" },
    twitter: { card: "summary", title, description },
  };
}
