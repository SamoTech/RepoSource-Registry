import { updated, items, source } from "../../../../lib/daily";
export const dynamic = "force-static";
export function GET() {
  return Response.json({
    generated_at: updated,
    source,
    repeat_exclusion_days: 7,
    total: items.length,
    results: items.map((r) => ({
      ...r,
      html_url: "https://github.com/" + r.full_name,
    })),
  });
}
