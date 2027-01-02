import { updated } from "../lib/daily";
import { registry } from "../lib/discovery.mjs";
import { repositoryPath, siteUrl } from "../lib/metadata";

const repositorySitemapLimit = 1000;

export const dynamic = "force-static";

export default function sitemap() {
  const { records, generated_at: weekly } = registry();
  const latest = new Date(Math.max(Date.parse(weekly), Date.parse(updated)));
  return [
    { url: `${siteUrl}/`, lastModified: latest },
    { url: `${siteUrl}/daily`, lastModified: updated },
    { url: `${siteUrl}/collections/mcp-and-ai-agents`, lastModified: weekly },
    { url: `${siteUrl}/data`, lastModified: latest },
    { url: `${siteUrl}/research`, lastModified: weekly },
    { url: `${siteUrl}/quality`, lastModified: weekly },
    ...records
      .filter((repo) => !repo.archived && repo.description?.trim())
      .slice(0, repositorySitemapLimit)
      .map((repo) => ({ url: siteUrl + repositoryPath(repo) })),
  ];
}
