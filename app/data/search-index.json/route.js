import { registry } from "../../../lib/discovery.mjs";

export const dynamic = "force-static";

export function GET() {
  const index = registry();
  const records = index.records.map((r) => ({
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
  return Response.json(
    {
      generated_at: index.generated_at,
      previous_at: index.previous_at || null,
      total: records.length,
      records,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}
