import unittest
from tools.daily import edition


def sample(day, name="org/repo", rid=1):
    date = f"2026-12-{day:02d}"
    row = dict(id=rid, full_name=name, stars=320, pushed_at=date+"T02:00:00Z")
    return dict(generated_at=date+"T06:43:00+00:00", groups=[{"items": [row]}]*4)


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

class ScheduleTests(unittest.TestCase):
    def test_recovery_window(self):
        from datetime import datetime
        from tools.daily_due import due
        yesterday = "2026-12-26T13:45:06+00:00"
        for time, expected in [("06:42", False), ("06:43", True), ("18:23", True)]:
            now = datetime.fromisoformat("2026-12-27T"+time+":00+00:00")
            self.assertEqual(due(now, yesterday), expected)
            self.assertFalse(due(now, "2026-12-27T06:45:00+00:00"))
        self.assertFalse(due(datetime.fromisoformat("2026-12-28T00:02:00+00:00"), yesterday))
        self.assertTrue(due(datetime.fromisoformat("2027-01-01T08:43:00+02:00"), yesterday))
