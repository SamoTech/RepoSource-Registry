"""Build a dated edition, retaining only identifiers for the repeat filter."""
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path


def edition(sample, prior):
    now = datetime.fromisoformat(sample["generated_at"]).astimezone(timezone.utc)
    day = now.date().isoformat()
    if prior and now <= datetime.fromisoformat(prior["generated_at"]):
        raise ValueError("Out-of-order sample")
    start = (now.date() - timedelta(days=7)).isoformat()
    history = {d: keys for d, keys in prior.get("history", {}).items() if start <= d < day}
    blocked = {key for keys in history.values() for key in keys}
    if len(sample["groups"]) != 4 or any(not g["items"] for g in sample["groups"]):
        raise ValueError("Incomplete sample")
    selected, seen = [], set()
    for group in sample["groups"]:
        for item in group["items"]:
            name = item["full_name"]
            if (not re.fullmatch(r"[a-zA-Z0-9-]+/[a-zA-Z0-9_.-]+", name)
                    or name.split("/")[1] in (".", "..") or not isinstance(item["id"], int)
                    or item["stars"] < 100 or not -480 <= (now - datetime.fromisoformat(
                        item["pushed_at"].replace("Z", "+00:00"))).total_seconds() <= 86401):
                raise ValueError("Invalid repository")
            keys = {str(item["id"]), name.casefold()}
            if keys & seen or keys & blocked:
                continue
            seen.update(keys)
            selected.append({k: item.get(k) for k in (
                "id", "full_name", "stars", "pushed_at", "language", "description")})
    selected.sort(key=lambda r: (-r["stars"], r["full_name"].casefold()))
    history[day] = sorted(seen | set(prior.get("history", {}).get(day, [])))
    return {"generated_at": now.isoformat(), "history": history, "items": selected}


if __name__ == "__main__":
    path = Path("data/daily.json")
    prior = json.loads(path.read_text()) if path.exists() else {}
    output = edition(json.loads(Path(sys.argv[1]).read_text()), prior)
    path.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"Published selection contains {len(output['items'])} distinct repositories")
