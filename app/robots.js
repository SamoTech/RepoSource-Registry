import { siteUrl } from "../lib/metadata";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/compare", "/search", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
