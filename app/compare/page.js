import { pageMeta } from "../../lib/metadata";
import { registry } from "../../lib/discovery.mjs";
import CompareClient from "./CompareClient";

export const dynamic = "force-static";

export const metadata = pageMeta(
  "/compare",
  "Compare repositories",
  "Compare two GitHub repositories by activity, stars, language, license and forks in the weekly snapshot.",
  { index: false },
);

export default function ComparePage() {
  const index = registry();
  return <CompareClient generatedAt={index.generated_at} previousAt={index.previous_at || null} />;
}
