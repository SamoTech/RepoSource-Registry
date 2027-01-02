import unittest
from datetime import datetime, timezone
from tools.daily import edition, purge_edition, reject_reason


def sample(day, name="org/repo", rid=1, **extra):
    date = f"2026-12-{day:02d}"
    row = dict(id=rid, full_name=name, stars=320, pushed_at=date + "T02:00:00Z", **extra)
    return dict(generated_at=date + "T06:43:00+00:00", groups=[{"items": [row]}] * 4)


def multi_sample(day, rows):
    date = f"2026-12-{day:02d}"
    return dict(generated_at=date + "T06:43:00+00:00", groups=[{"items": rows}] * 4)


class DailyTests(unittest.TestCase):
    def test_same_day_replaces(self):
        a = edition(sample(1), {})
        self.assertEqual(len(a["items"]), 1)
        b = edition(dict(sample(1), generated_at="2026-12-01T07:00:00+00:00"), a)
        self.assertEqual(b["items"], a["items"])

    def test_identity_and_expiry(self):
        a = edition(sample(1), {})
        self.assertFalse(edition(sample(2, "org/renamed"), a)["items"])
        self.assertFalse(edition(sample(8, "ORG/Repo", 2), a)["items"])
        self.assertEqual(len(edition(sample(9), a)["items"]), 1)

    def test_reject_partial_stale_and_bad_source(self):
        a = edition(sample(2), {})
        for s in [sample(1), sample(3, "org/.."), dict(sample(3), groups=[])]:
            with self.assertRaises(ValueError):
                edition(s, a)


class SpamFilterTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 20, 6, 43, tzinfo=timezone.utc)

    def test_regression_wan_motion_review_rejected(self):
        """Permanent regression test for destacalestari56/wan-motion-review (ID 1519922232)."""
        bad = {
            "id": 1519922232,
            "full_name": "destacalestari56/wan-motion-review",
            "stars": 996,
            "pushed_at": "2026-12-20T02:00:00Z",
            "language": None,
            "description": "Best Free AI Image And Realistic Video Generation Tools: https://pornsamurai.com/",
        }
        self.assertIsNotNone(reject_reason(bad, self.now))
        out = edition(multi_sample(20, [bad]), {})
        self.assertEqual(out["items"], [])
        self.assertNotIn("1519922232", out["history"].get("2026-12-20", []))
        self.assertNotIn("destacalestari56/wan-motion-review", out["history"].get("2026-12-20", []))

        # Even under a brand-new ID/owner, promotional URL with language=None and spam domain must fail.
        clone = dict(bad, id=999999999, full_name="freshacct/ai-video-tools")
        self.assertEqual(reject_reason(clone, self.now), "promotional_url_no_language")
        clone_with_lang = dict(clone, language="Python")
        self.assertEqual(reject_reason(clone_with_lang, self.now), "spam_domain_url")

    def test_adult_gambling_and_spam_rejected(self):
        cases = [
            dict(id=101, full_name="spammer/free-porn-hub", stars=200, language="Python", description="video scraper"),
            dict(id=102, full_name="spammer/slot-gacor-vip", stars=250, language="JavaScript", description="online slots"),
            dict(id=103, full_name="spammer/tool", stars=200, language="Python", description="Best casino betting site"),
            dict(id=104, full_name="spammer/viewer", stars=200, language="Kotlin", description="NSFW hentai reader", topics=["nsfw"]),
            dict(id=105, full_name="spammer/app", stars=200, language="Java", description="免费破解版下载"),
            dict(id=106, full_name="spammer/promo", stars=200, language=None, description="Check out https://example.com/promo"),
            dict(id=568497369, full_name="liufuyou/EhViewer", stars=600, language="Java", description="Android reader"),
            dict(id=1509303712, full_name="zeeekh35k/deepseek-pojia", stars=400, language="Python", description="pojia tool"),
        ]
        for row in cases:
            with self.subTest(name=row["full_name"]):
                self.assertIsNotNone(reject_reason(row, self.now))

    def test_legit_oss_accepted(self):
        legit = [
            dict(
                id=201,
                full_name="end-4/dots-hyprland",
                stars=8500,
                pushed_at="2026-12-20T02:00:00Z",
                language="QML",
                description="Usability-first dotfiles",
                topics=["dotfiles", "hyprland", "linux", "unixporn", "wayland"],
                forks_count=500,
                created_at="2023-05-01T00:00:00Z",
            ),
            dict(
                id=202,
                full_name="DaveGamble/cJSON",
                stars=11000,
                pushed_at="2026-12-20T02:00:00Z",
                language="C",
                description="Ultralightweight JSON parser in ANSI C",
                topics=[],
                forks_count=3200,
                created_at="2015-01-01T00:00:00Z",
            ),
            dict(
                id=203,
                full_name="mixxxdj/mixxx",
                stars=5400,
                pushed_at="2026-12-20T02:00:00Z",
                language="C++",
                description="Mixxx is Free DJ software that gives you everything you need to perform live mixes.",
                topics=["audio", "dj", "music"],
                forks_count=1400,
                created_at="2012-01-01T00:00:00Z",
            ),
            dict(
                id=204,
                full_name="StevenBlack/hosts",
                stars=27000,
                pushed_at="2026-12-20T02:00:00Z",
                language="Python",
                description="Consolidating and extending hosts files from several well-curated sources. Optionally pick extensions for porn, social media, and other categories.",
                topics=["ad-blocker", "gambling-filter", "hosts", "porn-filter", "pornblocker", "privacy"],
                forks_count=2200,
                created_at="2014-01-01T00:00:00Z",
            ),
        ]
        for row in legit:
            with self.subTest(name=row["full_name"]):
                self.assertIsNone(reject_reason(row, self.now))
        out = edition(multi_sample(20, legit), {})
        self.assertEqual({r["full_name"] for r in out["items"]}, {r["full_name"] for r in legit})

    def test_manufactured_stars_and_eligibility_rejected(self):
        # Too new (< 14 days)
        young = dict(
            id=301,
            full_name="acct/brand-new",
            stars=450,
            pushed_at="2026-12-20T02:00:00Z",
            language="Python",
            description="New project",
            forks_count=10,
            created_at="2026-12-15T00:00:00Z",
        )
        self.assertEqual(reject_reason(young, self.now), "repo_too_new")

        # High stars with 0 forks (>= 300 stars, 0 forks)
        zero_forks = dict(
            id=302,
            full_name="acct/bought-stars",
            stars=350,
            pushed_at="2026-12-20T02:00:00Z",
            language="Python",
            description="Utility script",
            forks_count=0,
            created_at="2025-01-01T00:00:00Z",
        )
        self.assertEqual(reject_reason(zero_forks, self.now), "zero_forks_high_stars")

        # Anomalous single-day star jump
        jumped = dict(
            id=303,
            full_name="acct/star-spike",
            stars=900,
            pushed_at="2026-12-20T02:00:00Z",
            language="Python",
            description="CLI tool",
            forks_count=12,
            created_at="2025-01-01T00:00:00Z",
        )
        self.assertEqual(reject_reason(jumped, self.now, prior_stars=200), "anomalous_star_jump")

    def test_purge_edition_cleans_items_and_history(self):
        dirty = {
            "generated_at": "2026-12-20T06:43:00+00:00",
            "history": {
                "2026-12-20": ["1519922232", "destacalestari56/wan-motion-review", "202", "davegamble/cjson"],
            },
            "items": [
                {
                    "id": 1519922232,
                    "full_name": "destacalestari56/wan-motion-review",
                    "stars": 996,
                    "pushed_at": "2026-12-20T02:00:00Z",
                    "language": None,
                    "description": "Best Free AI Image: https://pornsamurai.com/",
                },
                {
                    "id": 202,
                    "full_name": "DaveGamble/cJSON",
                    "stars": 11000,
                    "pushed_at": "2026-12-20T02:00:00Z",
                    "language": "C",
                    "description": "Ultralightweight JSON parser in ANSI C",
                },
            ],
        }
        cleaned = purge_edition(dirty)
        self.assertEqual([r["full_name"] for r in cleaned["items"]], ["DaveGamble/cJSON"])
        self.assertEqual(cleaned["history"]["2026-12-20"], ["202", "davegamble/cjson"])


class ScheduleTests(unittest.TestCase):
    def test_recovery_window(self):
        from tools.daily_due import due
        yesterday = "2026-12-26T13:45:06+00:00"
        for time, expected in [("06:42", False), ("06:43", True), ("18:23", True)]:
            now = datetime.fromisoformat("2026-12-27T" + time + ":00+00:00")
            self.assertEqual(due(now, yesterday), expected)
            self.assertFalse(due(now, "2026-12-27T06:45:00+00:00"))
        self.assertFalse(due(datetime.fromisoformat("2026-12-28T00:02:00+00:00"), yesterday))
        self.assertTrue(due(datetime.fromisoformat("2027-01-01T08:43:00+02:00"), yesterday))
