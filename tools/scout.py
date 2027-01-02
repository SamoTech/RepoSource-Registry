"""Bounded discovery sample separate from the weekly canonical snapshot."""
import json
from datetime import datetime, timezone, timedelta

from generate_list import API_URL, github_session, load_config, request_json


def sample(session, cfg, now):
    since = (now - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    groups = []
    for low, high in [(100, 499), (500, 999), (1000, 1999), (2000, None)]:
        band = f"{low}..{high}" if high else f">={low}"
        query = f"is:public archived:false fork:false stars:{band} pushed:>={since}"
        payload = request_json(session, API_URL, {
            "q": query, "sort": "stars", "order": "desc", "per_page": 100,
        }, cfg)
        if payload.get("incomplete_results") or not isinstance(payload.get("items"), list):
            raise RuntimeError("Incomplete scout response")
        rows = [{
            "id": r["id"],
            "full_name": r["full_name"],
            "stars": r["stargazers_count"],
            "language": r.get("language"),
            "description": (r.get("description") or "")[:240],
            "pushed_at": r["pushed_at"],
            "html_url": r["html_url"],
            "topics": list(r.get("topics") or []),
            "size": r.get("size"),
            "forks_count": r.get("forks_count"),
            "license": (
                (r.get("license") or {}).get("spdx_id")
                if isinstance(r.get("license"), dict)
                else r.get("license")
            ),
            "created_at": r.get("created_at"),
        } for r in payload["items"] if not r["archived"] and not r["fork"] and not r["private"]]
        groups.append({"query": query, "items": rows})
    return {"generated_at": now.isoformat(), "sample_per_band": 100, "groups": groups}


if __name__ == "__main__":
    print(json.dumps(sample(github_session(), load_config(), datetime.now(timezone.utc)), indent=2))
