"""Verify crawler responses from a local production build."""
import http.client
import json
import os
import socket
import subprocess
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit

ORIGIN = "https://ossama-hashim.cv/tools/repo-registry"
LANDINGS = ("/", "/daily", "/collections/mcp-and-ai-agents", "/search", "/data", "/research", "/quality")


class IndexingTags(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.canonicals = []
        self.robots = []
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs["href"])
        if tag == "meta" and attrs.get("name") in ("robots", "googlebot"):
            self.robots.extend(d.strip() for d in attrs["content"].lower().split(","))


def request(port, path, agent="Googlebot"):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    try:
        conn.request("GET", path, headers={"User-Agent": agent})
        response = conn.getresponse()
        headers = {key.lower(): value for key, value in response.getheaders()}
        return response.status, headers, response.read().decode("utf-8")
    finally:
        conn.close()


def public_url(path):
    return ORIGIN + "/" if path == "/" else ORIGIN + path


def repo_path(row):
    return "/repo/" + "/".join(quote(row[key], safe="") for key in ("owner", "name"))


def check(port):
    snapshot = json.loads(Path("data/repositories.json").read_text())
    rows = snapshot["repositories"]
    eligible = [
        row for row in rows if not row["archived"] and (row["description"] or "").strip()
    ]
    expected = [repo_path(row) for row in eligible[:1000]]

    status, _, xml = request(port, "/sitemap.xml")
    assert status == 200
    entries = ET.fromstring(xml).findall("{*}url")
    locs = [entry.findtext("{*}loc") for entry in entries]
    assert len(locs) == len(set(locs))
    assert set(locs) == {public_url(path) for path in (*LANDINGS, *expected)}
    lastmods = {entry.findtext("{*}loc"): entry.findtext("{*}lastmod") for entry in entries}
    weekly = snapshot["generated_at"]
    daily = json.loads(Path("data/daily.json").read_text())["generated_at"]
    latest = max(daily, weekly)
    dates = {"/": latest, "/daily": daily, "/collections/mcp-and-ai-agents": weekly,
             "/search": weekly, "/data": latest, "/research": weekly, "/quality": weekly}
    for path, stamp in dates.items():
        assert lastmods[public_url(path)].replace(".000Z", "Z") == stamp, path
    assert all(lastmods[public_url(path)] is None for path in expected)

    status, _, robots = request(port, "/robots.txt")
    assert status == 200 and "Sitemap: " + ORIGIN + "/sitemap.xml" in robots
    assert "Disallow:" not in robots
    archived = repo_path(next(row for row in rows if row["archived"]))
    undescribed = repo_path(next(row for row in rows if not row["description"]))
    indexable = {
        **dict.fromkeys(LANDINGS),
        "/search?utm_source=regression": "/search",
        "/search?status=all&sort=stars&page=01&minStars=0&q=%20": "/search",
        expected[0]: None,
        expected[-1]: None,
        repo_path(eligible[1000]): None,
        archived: None,
        undescribed: None,
    }
    for path, canonical in indexable.items():
        status, headers, html = request(port, path)
        tags = IndexingTags(html)
        assert status == 200, (path, status)
        assert tags.canonicals == [public_url(canonical or path)], (path, tags.canonicals)
        assert "noindex" not in tags.robots and "x-robots-tag" not in headers, path

    excluded = (
        "/search?language=Python",
        "/search?sort=growth",
        "/search?page=2",
        "/search?with=codecrafters-io%2Fbuild-your-own-x",
        "/search?language=Python&language=JavaScript",
        "/search?page=bad",
        "/compare",
        "/compare?a=freeCodeCamp%2FfreeCodeCamp&b=codecrafters-io%2Fbuild-your-own-x",
    )
    for path in excluded:
        status, _, html = request(port, path)
        tags = IndexingTags(html)
        assert status == 200 and tags.robots == ["noindex", "follow"], (path, status, tags.robots)
        assert not tags.canonicals, (path, tags.canonicals)

    canonical = next(path for path in expected if path != path.lower())
    query = "utm_source=audit&tag=one&tag=two"
    for agent in ("Googlebot", "Mozilla/5.0"):
        status, headers, _ = request(port, canonical.lower() + "?" + query, agent)
        assert status == 308, (agent, status)
        target = urlsplit(headers["location"])
        assert target.path == canonical and parse_qs(target.query) == parse_qs(query), target
        for path in ("/repo/-nonexistent-owner/does-not-exist", "/nonexistent-registry-route"):
            status, _, html = request(port, path, agent)
            tags = IndexingTags(html)
            assert status == 404 and tags.robots == ["noindex"], (agent, path, status, tags.robots)
            assert not tags.canonicals, (agent, path, tags.canonicals)

    for path in ("/api/v1/daily", "/api/v1/daily.csv", "/api/v1/repositories?limit=1", "/llms.txt", "/llms-full.txt"):
        status, headers, body = request(port, path)
        assert status == 200 and headers.get("x-robots-tag") == "noindex" and body, (path, status)
    status, headers, _ = request(port, "/llm-full.txt")
    assert status == 308 and headers["location"] == "/llms-full.txt"
    print(f"Verified {len(locs)} sitemap URLs, crawler metadata, redirects, 404s and machine-readable routes")


def check_export(root):
    """Check generated Pages files directly. Static exports cannot run next start."""
    from datetime import datetime
    from urllib.parse import unquote

    snapshot = json.loads(Path("data/repositories.json").read_text())
    daily = json.loads(Path("data/daily.json").read_text())["generated_at"]
    weekly = snapshot["generated_at"]
    latest = max(daily, weekly)
    dates = {"/": latest, "/daily": daily, "/collections/mcp-and-ai-agents": weekly,
             "/data": latest, "/research": weekly, "/quality": weekly}
    rows = [row for row in snapshot["repositories"]
            if not row["archived"] and (row["description"] or "").strip()]
    expected = {ORIGIN + path: stamp for path, stamp in dates.items()}
    expected.update({ORIGIN + repo_path(row): None for row in rows[:1000]})
    entries = ET.parse(root / "sitemap.xml").findall("{*}url")
    assert len(entries) == len(expected)
    assert {entry.findtext("{*}loc") for entry in entries} == set(expected)
    for entry in entries:
        url = entry.findtext("{*}loc")
        stamp = entry.findtext("{*}lastmod")
        if expected[url]:
            # JavaScript Date serializes the source timestamp to milliseconds.
            assert abs((datetime.fromisoformat(stamp) -
                        datetime.fromisoformat(expected[url])).total_seconds()) < 0.001, url
        else:
            assert stamp is None, url
        path = unquote(url[len(ORIGIN):])
        file = root / ("index.html" if path == "/" else path[1:] + ".html")
        tags = IndexingTags(file.read_text(encoding="utf-8"))
        assert tags.canonicals == [public_url(path)], (url, tags.canonicals)
        assert "noindex" not in tags.robots, url

    rules = (root / "robots.txt").read_text().splitlines()
    assert "Sitemap: " + ORIGIN + "/sitemap.xml" in rules
    for slug in ("search", "compare", "404"):
        tags = IndexingTags((root / (slug + ".html")).read_text(encoding="utf-8"))
        assert "noindex" in tags.robots and not tags.canonicals, slug
        if slug != "404":
            assert "follow" in tags.robots and "Disallow: /" + slug in rules
    assert not (root / "nonexistent-registry-route.html").exists()
    blocks = (root / "_headers").read_text().strip().split("\n\n")
    headers = {b.splitlines()[0]: {line.strip().lower() for line in b.splitlines()[1:]}
               for b in blocks}
    for path in ("api/v1/daily", "api/v1/daily.csv", "api/v1/repositories",
                 "llms.txt", "llms-full.txt", "data/search-index.json"):
        assert (root / path).stat().st_size > 0, path
        assert "x-robots-tag: noindex" in headers["/" + path], path
    redirects = (root / "_redirects").read_text().splitlines()
    assert "/llm-full.txt /llms-full.txt 301" in redirects
    assert "/tools/repo-registry/* /:splat 200" in redirects
    print(f"Verified {len(entries)} exported sitemap pages, dates, indexing tags and Pages rules")


def main():
    if json.loads(Path(".next/required-server-files.json").read_text())["config"].get("output") == "export":
        check_export(Path("out"))
        return
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    with subprocess.Popen(
        ["node", "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", str(port)],
        env={**os.environ, "NEXT_TELEMETRY_DISABLED": "1"},
    ) as server:
        try:
            for _ in range(100):
                if server.poll() is not None:
                    raise RuntimeError("Next.js stopped before becoming ready")
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=0.2):
                        break
                except ConnectionRefusedError:
                    time.sleep(0.1)
            else:
                raise RuntimeError("Next.js did not become ready")
            check(port)
        finally:
            server.terminate()


if __name__ == "__main__":
    main()
