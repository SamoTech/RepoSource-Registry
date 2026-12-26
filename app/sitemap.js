import {updated} from "../lib/daily";
import { registry } from "../lib/discovery.mjs";
const siteUrl = "https://repo-source-registry.vercel.app";

export const dynamic = "force-static";

export default function sitemap() {
  return [
    ...registry()
      .records.filter((r) => !r.archived && r.description)
      .slice(0, 1000)
      .map((r) => ({
        url:
          siteUrl +
          "/repo/" +
          encodeURIComponent(r.owner) +
          "/" +
          encodeURIComponent(r.name),
        changeFrequency: "weekly",
        priority: 0.6,
      })),
    { url: siteUrl, lastModified: updated, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/daily`, lastModified: updated, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/search`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/data`, lastModified: updated, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/research`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/quality`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
