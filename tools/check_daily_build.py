"""Compare the production HTML, API and structured data with the current edition."""
import json
import re
from pathlib import Path

root = Path(".next/server/app")
daily = (root / "daily.html").read_text()
edition = json.loads(Path("data/daily.json").read_text())
api = json.loads((root / "api/v1/daily.body").read_text())
rows = edition["items"]
assert len(rows) == api["total"] == len({r["id"] for r in rows}) == len({r["full_name"].casefold() for r in rows})
assert api["generated_at"] == edition["generated_at"]
assert edition["generated_at"] in (root / "index.html").read_text()
assert 'rel="canonical" href="https://repo-source-registry.vercel.app/daily"' in daily
assert "noindex" not in daily
graphs = [json.loads(text) for text in re.findall(r'<script type="application/ld\+json">(.*?)</script>', daily)]
listing, = [node for graph in graphs for node in graph.get("@graph", []) if node["@type"] == "ItemList"]
urls = {"https://github.com/" + r["full_name"] for r in rows}
assert urls == {r["html_url"] for r in api["results"]} == {r["url"] for r in listing["itemListElement"]}
assert all(daily.count(f'href="{url}"') == 1 for url in urls)
assert "/daily</loc>" in (root / "sitemap.xml.body").read_text()
print(f"Verified {len(rows)} distinct daily repositories across HTML, JSON-LD and API")
