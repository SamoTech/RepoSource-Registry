import { pageMeta } from "../../lib/metadata";
import { getStats } from "../../lib/registry";
import { registry, search } from "../../lib/discovery.mjs";
import SearchClient from "./SearchClient";

export const dynamic = "force-static";

export const metadata = pageMeta(
  "/search",
  "Discover GitHub repositories",
  "Search and filter the RepoSource Registry snapshot by repository, owner, language, category, topic, or star range.",
  { index: false },
);

export default async function SearchPage() {
  const index = registry();
  const stats = await getStats();
  const { results } = search(index, { limit: 20 });
  const initialResults = results.map((r) => ({
    n: r.full_name,
    o: r.owner,
    r: r.name,
    d: (r.description || "").slice(0, 140),
    s: r.stars || 0,
    sd: r.star_delta ?? null,
    f: r.forks || 0,
    l: r.primary_language || "",
    lic: r.license || "",
    a: r.activity_status || "",
    p: (r.pushed_at || "").slice(0, 10),
    c: Array.isArray(r.categories) ? r.categories : [],
    t: Array.isArray(r.topics) ? r.topics.slice(0, 4) : [],
    ar: r.archived ? 1 : 0,
    nw: r.is_new ? 1 : 0,
    sc: r.discovery_score || 0,
    u: r.html_url || "",
  }));
  const languages = Object.keys(stats.languages || {}).sort();
  const categories = [...index.categories.keys()].sort();
  return (
    <SearchClient
      initialResults={initialResults}
      totalCount={stats.repository_count}
      generatedAt={index.generated_at}
      previousAt={index.previous_at || null}
      languages={languages}
      categories={categories}
    />
  );
}
