import json
import unittest
from unittest.mock import patch

import generate_list as g
from tools.generate_discovery import render_catalog


class SnapshotTests(unittest.TestCase):
    def test_bad_counts(self):
        for payload in [{}, {"total_count": -1}, {"total_count": 0, "incomplete_results": True}]:
            with patch.object(g, "request_json", return_value=payload), self.assertRaises(RuntimeError):
                g.search_count(None, "query", {})

    def test_drop_guard(self):
        for size in (0, 94):
            with self.assertRaises(RuntimeError):
                g.guard_snapshot(100, size)
        g.guard_snapshot(100, 95)

    def test_manifest(self):
        m = json.loads((g.DATA_DIR / "manifest.json").read_text())
        for name, meta in m["files"].items():
            path = g.ROOT / name
            self.assertEqual(path.stat().st_size, meta["bytes"], name)
            self.assertEqual(g.sha256_file(path), meta["sha256"], name)

    def test_catalog_matches_language_files(self):
        stats = json.loads((g.DATA_DIR / "statistics.json").read_text())
        catalog = render_catalog(stats)
        for language, slug in g.unique_slugs(set(stats["languages"])).items():
            with (g.DATA_DIR / "languages" / (slug + ".json")).open() as stream:
                stream.readline()
                self.assertEqual(json.loads("{" + stream.readline().rstrip(",\n") + "}")["language"], language)
            line = next(x for x in catalog.splitlines() if x.startswith(f"| **{language}** |"))
            self.assertIn(f"/{slug}.json", line)

    def test_daily_sample(self):
        from datetime import datetime, timezone
        from tools.scout import sample
        now = datetime(2026, 12, 21, tzinfo=timezone.utc)
        with patch("tools.scout.request_json", return_value={"items": []}) as fetch:
            data = sample(None, {}, now)
            self.assertEqual(fetch.call_count, 4)
            self.assertIn("stars:100..499 pushed:>=2026-12-20T00:00:00Z", data["groups"][0]["query"])
        with patch("tools.scout.request_json", return_value={"incomplete_results": True, "items": []}):
            with self.assertRaises(RuntimeError):
                sample(None, {}, now)
