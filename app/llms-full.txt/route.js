import { readFileSync } from "node:fs";
import { join } from "node:path";
import stats from "../../data/statistics.json";
import manifest from "../../data/manifest.json";
import { updated, items, origin } from "../../lib/daily";

export const dynamic = "force-static";
export function GET() {
  const chapters = [
    readFileSync(join(process.cwd(), "docs/methodology.md"), "utf8"),
    readFileSync(join(process.cwd(), "docs/data-dictionary.md"), "utf8"),
    readFileSync(join(process.cwd(), "docs/discovery.md"), "utf8"),
    readFileSync(join(process.cwd(), "docs/research.md"), "utf8"),
  ];
  const text = [
    readFileSync(join(process.cwd(), "public/llms.txt"), "utf8"),
    "## Published editions",
    "Daily selection collected " +
      updated +
      " — " +
      items.length +
      " distinct repositories. JSON at " +
      origin +
      "/api/v1/daily and CSV at " +
      origin +
      "/api/v1/daily.csv.",
    "Weekly snapshot collected " +
      stats.generated_at +
      " — " +
      stats.repository_count +
      " repositories. Dataset version " +
      manifest.dataset_version +
      ", schema " +
      manifest.schema_version +
      ". Counts can overlap across editions. Never add them together.",
    "Weekly JSON https://raw.githubusercontent.com/SamoTech/RepoSource-Registry/main/data/repositories.json\nWeekly CSV https://raw.githubusercontent.com/SamoTech/RepoSource-Registry/main/data/repositories.csv\nIntegrity manifest https://raw.githubusercontent.com/SamoTech/RepoSource-Registry/main/data/manifest.json",
    "## Weekly index documentation",
    ...chapters,
  ]
    .join("\n\n")
    .replaceAll("http://localhost:3000", origin);
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
