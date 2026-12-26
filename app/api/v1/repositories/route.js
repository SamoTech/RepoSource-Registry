import { registry, search, fields } from "../../../../lib/discovery.mjs";

export function GET(request) {
  const params = new URL(request.url).searchParams;
  const index = registry();
  try {
    for (const key of params.keys()) {
      if (!fields.includes(key) || params.getAll(key).length !== 1)
        throw new Error("Unknown or repeated parameter");
    }
    return Response.json(search(index, Object.fromEntries(params)), {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=3600",
        "X-Robots-Tag": "noindex",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
}
