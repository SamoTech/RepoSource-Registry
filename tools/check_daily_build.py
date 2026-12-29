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
assert 'rel="canonical" href="https://ossama-hashim.cv/tools/repo-registry/daily"' in daily
assert "noindex" not in daily
graphs = [json.loads(text) for text in re.findall(r'<script type="application/ld\+json">(.*?)</script>', daily)]
listing, = [node for graph in graphs for node in graph.get("@graph", []) if node["@type"] == "ItemList"]
urls = {"https://github.com/" + r["full_name"] for r in rows}
assert urls == {r["html_url"] for r in api["results"]} == {r["url"] for r in listing["itemListElement"]}
assert all(daily.count(f'href="{url}"') == 1 for url in urls)
assert "/daily</loc>" in (root / "sitemap.xml.body").read_text()
print(f"Verified {len(rows)} distinct daily repositories across HTML, JSON-LD and API")

# Both editions and their public documentation must stay in sync after rebuilds.
import csv
import io
weekly = json.loads(Path("data/statistics.json").read_text())
hub = (root / "data.html").read_text()
reference = (root / "llms-full.txt.body").read_text()
for value in [edition["generated_at"], weekly["generated_at"]]:
    assert value in reference and value in hub
assert "/llms-full.txt" in Path("public/llms.txt").read_text()
assert "/api/v1/daily.csv" in hub and "/llms-full.txt" in hub
export = (root / "api/v1/daily.csv.body").read_text(encoding="utf-8-sig")
assert [r["id"] for r in csv.DictReader(io.StringIO(export))] == [str(r["id"]) for r in rows]
assert "## Weekly index documentation" in reference
dataset = json.loads(Path("dataset.json").read_text())
hub_graphs = [json.loads(text) for text in re.findall(r'<script type="application/ld\+json">(.*?)</script>', hub)]
weekly_schema, = [graph for graph in hub_graphs if graph["@type"] == "Dataset" and graph["name"] == dataset["name"]]
assert weekly_schema["dateModified"] == weekly["generated_at"]
for field in ("version", "license", "isBasedOn"):
    assert weekly_schema[field] == dataset[field], field
assert all(download["@type"] == "DataDownload" and download["contentUrl"] in hub for download in weekly_schema["distribution"])
assert [{key: download[key] for key in ("encodingFormat", "contentUrl")} for download in weekly_schema["distribution"]] == dataset["distribution"]
print("Verified both editions, daily CSV order and weekly dataset provenance and downloads")
