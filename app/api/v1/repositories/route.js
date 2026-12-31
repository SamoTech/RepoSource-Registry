import { registry, search } from "../../../../lib/discovery.mjs";

export const dynamic = "force-static";

export function GET() {
  const index = registry();
  return Response.json(search(index, {}), {
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
