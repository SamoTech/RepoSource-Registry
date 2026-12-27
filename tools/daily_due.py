"""Gate scheduled and deployment checks against the latest published UTC date."""
import json
from datetime import datetime, timezone
from pathlib import Path


def due(now, published):
    now = now.astimezone(timezone.utc)
    slot = now.replace(hour=6, minute=43, second=0, microsecond=0)
    last = datetime.fromisoformat(published).astimezone(timezone.utc)
    return now >= slot and last.date() < now.date()


if __name__ == "__main__":
    stamp = json.loads(Path("data/daily.json").read_text())["generated_at"]
    print("due=" + str(due(datetime.now(timezone.utc), stamp)).lower())
