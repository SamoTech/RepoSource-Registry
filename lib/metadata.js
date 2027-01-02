export const siteUrl = "https://ossama-hashim.cv/tools/repo-registry";

export function repositoryPath({ owner, name }) {
  return `/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
}

const defaultOgImage = {
  url: "https://ossama-hashim.cv/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "RepoSource Registry by Ossama Hashim (SamoTech)",
};

export function pageMeta(path, title, description, { index = true } = {}) {
  const normalizedPath = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const url = `${siteUrl.replace(/\/$/, "")}${normalizedPath}`;
  return {
    title,
    description,
    ...(index ? { alternates: { canonical: url } } : {}),
    openGraph: {
      url,
      title,
      description,
      type: "website",
      siteName: "RepoSource Registry",
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [defaultOgImage.url],
    },
    robots: { index, follow: true },
  };
}
