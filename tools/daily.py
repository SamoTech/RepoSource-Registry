"""Build a dated edition, retaining only identifiers for the repeat filter."""
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

DENYLIST_PATH = Path(__file__).resolve().parents[1] / "data" / "denylist.json"
URL_RE = re.compile(r"https?://[^\s<>\"')\]]+", re.IGNORECASE)


def load_denylist(path=DENYLIST_PATH):
    """Load the internal denylist and spam filter rules (fail-closed)."""
    raw = json.loads(Path(path).read_text(encoding="utf-8"))
    return {
        "repo_ids": {int(i) for i in raw.get("repo_ids", [])},
        "owners": {str(o).casefold() for o in raw.get("owners", [])},
        "full_names": {str(n).casefold() for n in raw.get("full_names", [])},
        "blocked_patterns": [
            re.compile(p, re.IGNORECASE) for p in raw.get("blocked_patterns", [])
        ],
        "blocked_substrings": [
            str(s).casefold() for s in raw.get("blocked_substrings", [])
        ],
        "blocker_context_patterns": [
            re.compile(p, re.IGNORECASE)
            for p in raw.get("blocker_context_patterns", [])
        ],
        "spam_domains": {str(d).casefold() for d in raw.get("spam_domains", [])},
        "spam_domain_tokens": [
            str(t).casefold() for t in raw.get("spam_domain_tokens", [])
        ],
        "eligibility": {
            "min_repo_age_days": int(
                raw.get("eligibility", {}).get("min_repo_age_days", 14)
            ),
            "zero_fork_star_threshold": int(
                raw.get("eligibility", {}).get("zero_fork_star_threshold", 300)
            ),
            "max_single_day_star_jump": int(
                raw.get("eligibility", {}).get("max_single_day_star_jump", 500)
            ),
        },
    }


def _normalize_text(text):
    return re.sub(r"[_/]+", " ", text or "")


def _is_spam_host(host, denylist):
    host = (host or "").casefold().strip(".")
    if not host:
        return False
    for domain in denylist["spam_domains"]:
        if host == domain or host.endswith("." + domain):
            return True
    for token in denylist["spam_domain_tokens"]:
        if token in host:
            return True
    return False


def reject_reason(item, now, denylist=None, prior_stars=None):
    """Return a rejection reason string if the item should be filtered out, else None."""
    rules = denylist if denylist is not None else load_denylist()
    rid = item.get("id")
    full_name = str(item.get("full_name") or "")
    full_name_cf = full_name.casefold()
    owner_cf = full_name.split("/", 1)[0].casefold() if "/" in full_name else ""

    if rid in rules["repo_ids"]:
        return "denylisted_id"
    if owner_cf in rules["owners"]:
        return "denylisted_owner"
    if full_name_cf in rules["full_names"]:
        return "denylisted_full_name"

    description = str(item.get("description") or "")
    language = item.get("language")
    urls = URL_RE.findall(description)
    if urls:
        if language is None:
            return "promotional_url_no_language"
        for url in urls:
            if _is_spam_host(urlsplit(url).hostname, rules):
                return "spam_domain_url"

    topics = item.get("topics") or []
    topics_text = " ".join(str(t) for t in topics)
    raw_corpus = f"{full_name} {description} {topics_text}"
    normalized_corpus = _normalize_text(raw_corpus)
    raw_corpus_cf = raw_corpus.casefold()

    is_blocker_tool = language is not None and any(
        pat.search(raw_corpus) or pat.search(normalized_corpus)
        for pat in rules["blocker_context_patterns"]
    )
    if not is_blocker_tool:
        for pat in rules["blocked_patterns"]:
            if pat.search(normalized_corpus):
                return "blocked_pattern"
        for sub in rules["blocked_substrings"]:
            if sub in raw_corpus_cf:
                return "blocked_substring"

    elig = rules["eligibility"]
    stars = item.get("stars", 0)
    forks_count = item.get("forks_count")
    created_at = item.get("created_at")
    age_days = None

    if created_at is not None:
        try:
            created_dt = datetime.fromisoformat(
                str(created_at).replace("Z", "+00:00")
            ).astimezone(timezone.utc)
        except ValueError:
            return "invalid_created_at"
        age_days = (now - created_dt).total_seconds() / 86400.0
        if age_days < elig["min_repo_age_days"]:
            return "repo_too_new"

    if forks_count is not None:
        if stars >= elig["zero_fork_star_threshold"] and forks_count == 0:
            return "zero_forks_high_stars"

    max_jump = elig["max_single_day_star_jump"]
    if prior_stars is not None and (stars - prior_stars) >= max_jump:
        return "anomalous_star_jump"

    star_delta = item.get("star_delta")
    if star_delta is not None and star_delta >= max_jump:
        return "anomalous_star_jump"

    if (
        age_days is not None
        and forks_count is not None
        and (stars / max(age_days, 1.0)) >= max_jump
        and forks_count < max(5, stars * 0.01)
    ):
        return "anomalous_star_velocity"

    return None


def purge_edition(data, denylist=None):
    """Apply the current filter and denylist to an existing daily.json payload."""
    rules = denylist if denylist is not None else load_denylist()
    now = datetime.fromisoformat(data["generated_at"]).astimezone(timezone.utc)
    kept_items = [
        item for item in data.get("items", []) if reject_reason(item, now, rules) is None
    ]
    blocked_ids = {str(i) for i in rules["repo_ids"]}
    cleaned_history = {}
    for day, keys in data.get("history", {}).items():
        cleaned = []
        for key in keys:
            k_cf = str(key).casefold()
            owner_cf = k_cf.split("/", 1)[0] if "/" in k_cf else ""
            if (
                str(key) in blocked_ids
                or k_cf in rules["full_names"]
                or (owner_cf and owner_cf in rules["owners"])
            ):
                continue
            cleaned.append(key)
        cleaned_history[day] = cleaned
    return {
        "generated_at": data["generated_at"],
        "history": cleaned_history,
        "items": kept_items,
    }


def edition(sample, prior, denylist=None):
    rules = denylist if denylist is not None else load_denylist()
    now = datetime.fromisoformat(sample["generated_at"]).astimezone(timezone.utc)
    day = now.date().isoformat()
    if prior and now <= datetime.fromisoformat(prior["generated_at"]):
        raise ValueError("Out-of-order sample")
    start = (now.date() - timedelta(days=7)).isoformat()
    history = {d: keys for d, keys in prior.get("history", {}).items() if start <= d < day}
    blocked = {key for keys in history.values() for key in keys}
    prior_stars_by_id = {
        r["id"]: r["stars"]
        for r in prior.get("items", [])
        if isinstance(r.get("id"), int) and isinstance(r.get("stars"), int)
    }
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
            if reject_reason(
                item, now, denylist=rules, prior_stars=prior_stars_by_id.get(item["id"])
            ) is not None:
                continue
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
