import { items, day } from "../../../../lib/daily";
import { dailyCSV } from "../../../../lib/csv.mjs";
export const dynamic = "force-static";
export function GET() {
  return new Response(dailyCSV(items), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="reposource-' + day + '.csv"',
    },
  });
}
