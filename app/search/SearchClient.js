"use client";
import { useEffect, useMemo, useState } from "react";
import { hubPath } from "../../lib/hub-path.mjs";
import Link from "next/link";

function repoPath(r) {
  return `/repo/${encodeURIComponent(r.o)}/${encodeURIComponent(r.r)}`;
}

function safeGithub(u) {
  return typeof u === "string" && /^https:\/\/github\.com\//.test(u);
}

function readParams(initial = false) {
  if (initial || typeof window === "undefined") {
    return { q: "", topic: "", language: "", category: "", minStars: "", license: "", status: "all", newOnly: "", sort: "stars", page: 1, withRepo: "" };
  }
  const sp = new URLSearchParams(window.location.search);
  return {
    q: (sp.get("q") || "").trim().slice(0, 160),
    topic: (sp.get("topic") || "").trim().slice(0, 160),
    language: (sp.get("language") || "").trim(),
    category: (sp.get("category") || "").trim(),
    minStars: (sp.get("minStars") || "").trim(),
    license: (sp.get("license") || "").trim().slice(0, 160),
    status: (sp.get("status") || "all").trim(),
    newOnly: (sp.get("new") || "").trim(),
    sort: (sp.get("sort") || "stars").trim(),
    page: Math.max(1, parseInt(sp.get("page") || "1", 10) || 1),
    withRepo: (sp.get("with") || "").trim().slice(0, 160),
  };
}

export default function SearchClient({ initialResults, totalCount, generatedAt, previousAt, languages, categories }) {
  const [filters, setFilters] = useState(() => readParams(true));
  const [allRecords, setAllRecords] = useState(null);
  const [loading, setLoading] = useState(false);

  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const onPop = () => setFilters(readParams());
    onPop();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const hasActiveQuery = Boolean(
    filters.q || filters.topic || filters.language || filters.category || filters.minStars ||
    filters.license || (filters.status && filters.status !== "all") || filters.newOnly ||
    (filters.sort && filters.sort !== "stars") || filters.page > 1 || filters.withRepo
  );

  useEffect(() => {
    if (allRecords || !hasActiveQuery) {
      setLoading(false);
      setFailed(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetch(hubPath("/data/search-index.json"))
      .then(async (r) => {
        if (!r.ok) throw Error("Index unavailable");
        const data = await r.json();
        if (!Array.isArray(data?.records) || !data.records.length) throw Error("Invalid index");
        return data;
      })
      .then((d) => { if (alive) { setAllRecords(d.records || []); setLoading(false); } })
      .catch(() => { if (alive) { setFailed(true); setLoading(false); } });
    return () => { alive = false; };
  }, [allRecords, hasActiveQuery, attempt]);

  const applyFilters = (next) => {
    const merged = { ...filters, ...next };
    setFilters(merged);
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams();
      if (merged.q) sp.set("q", merged.q);
      if (merged.topic) sp.set("topic", merged.topic);
      if (merged.language) sp.set("language", merged.language);
      if (merged.category) sp.set("category", merged.category);
      if (merged.minStars) sp.set("minStars", merged.minStars);
      if (merged.license) sp.set("license", merged.license);
      if (merged.status && merged.status !== "all") sp.set("status", merged.status);
      if (merged.newOnly) sp.set("new", merged.newOnly);
      if (merged.sort && merged.sort !== "stars") sp.set("sort", merged.sort);
      if (merged.page > 1) sp.set("page", String(merged.page));
      if (merged.withRepo) sp.set("with", merged.withRepo);
      const qs = sp.toString();
      window.history.pushState({}, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
    }
  };

  const { total, results } = useMemo(() => {
    if (!allRecords) return hasActiveQuery ? { total: 0, results: [] } : { total: totalCount, results: initialResults };
    const ql = filters.q.toLowerCase();
    const tl = filters.topic.toLowerCase();
    const ll = filters.license.toLowerCase();
    const minS = Number(filters.minStars) || 0;
    let arr = allRecords.filter((r) => {
      if (ql && !(r.n.toLowerCase().includes(ql) || r.d.toLowerCase().includes(ql) || r.t.some((x) => x.toLowerCase().includes(ql)))) return false;
      if (tl && !r.t.some((x) => x.toLowerCase() === tl)) return false;
      if (filters.language && r.l !== filters.language) return false;
      if (filters.category && !r.c.includes(filters.category)) return false;
      if (minS > 0 && r.s < minS) return false;
      if (ll && !r.lic.toLowerCase().includes(ll)) return false;
      if (filters.status === "maintained" && r.ar) return false;
      if (filters.status === "archived" && !r.ar) return false;
      if ((filters.status === "active" || filters.status === "inactive" || filters.status === "unknown") && r.a !== filters.status) return false;
      if (filters.newOnly === "1" && !r.nw) return false;
      return true;
    });
    if (filters.sort === "growth") arr = [...arr].sort((a, b) => (b.sd ?? -1e9) - (a.sd ?? -1e9));
    else if (filters.sort === "balanced") arr = [...arr].sort((a, b) => (b.sc || 0) - (a.sc || 0));
    else if (filters.sort === "updated") arr = [...arr].sort((a, b) => (b.p || "").localeCompare(a.p || ""));
    else arr = [...arr].sort((a, b) => b.s - a.s);
    const start = (filters.page - 1) * 20;
    return { total: arr.length, results: arr.slice(start, start + 20) };
  }, [allRecords, filters, initialResults, totalCount, hasActiveQuery]);

  const onSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    applyFilters({
      q: String(fd.get("q") || "").trim(),
      topic: String(fd.get("topic") || "").trim(),
      language: String(fd.get("language") || "").trim(),
      category: String(fd.get("category") || "").trim(),
      minStars: String(fd.get("minStars") || "").trim(),
      license: String(fd.get("license") || "").trim(),
      status: String(fd.get("status") || "all").trim(),
      newOnly: String(fd.get("new") || "").trim(),
      sort: String(fd.get("sort") || "stars").trim(),
      page: 1,
    });
  };

  return (
    <div className="shell page">
      <div className="section-kicker">DISCOVERY / REGISTRY</div>
      <div className="page-heading">
        <div>
          <h1>Explore repositories</h1>
          <p className="lead small">
            Search the published snapshot by repository, owner, language, category, topic, or star range.
          </p>
        </div>
        <div className="page-counter">
          <strong>{totalCount.toLocaleString()}</strong>
          <span>indexed records</span>
        </div>
      </div>

      <div className="chips">
        <button type="button" className="chip" onClick={() => applyFilters({ sort: "growth", status: "maintained", page: 1 })}>
          ↗ Rising stars
        </button>
        <button type="button" className="chip" onClick={() => applyFilters({ newOnly: "1", page: 1 })}>
          New to the index
        </button>
        <button type="button" className="chip" onClick={() => applyFilters({ status: "active", sort: "balanced", page: 1 })}>
          Active projects
        </button>
        <Link className="chip" href="/compare">
          Compare two
        </Link>
      </div>

      <p>
        Changes from {previousAt?.slice(0, 10) || "no baseline"} to {generatedAt.slice(0, 10)}. Balanced ranking weights stars (50%), forks (20%) and push recency (30%).
      </p>

      {filters.withRepo && (
        <p>Comparing with <b>{filters.withRepo}</b>. Choose another project below.</p>
      )}

      <form key={JSON.stringify(filters)} className="filters explore" onSubmit={onSubmit}>
        <label className="filter-search">
          <span className="sr-only">Search text</span>
          <input name="q" maxLength={160} defaultValue={filters.q} placeholder="Name, owner, description, topic…" aria-label="Search repositories" />
        </label>
        <input name="topic" maxLength={160} defaultValue={filters.topic} placeholder="Exact topic" aria-label="Filter by topic" />
        <select name="language" defaultValue={filters.language} aria-label="Filter by language">
          <option value="">All languages</option>
          {languages.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
        <select name="category" defaultValue={filters.category} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
        <input name="minStars" type="number" min="0" max="100000000" defaultValue={filters.minStars} aria-label="Minimum stars" placeholder="Minimum stars" />
        <input name="license" maxLength={160} defaultValue={filters.license} aria-label="License" placeholder="License, e.g. MIT" />
        <select name="status" defaultValue={filters.status} aria-label="Activity">
          <option value="all">All statuses</option>
          <option value="maintained">Exclude archived</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="unknown">Unknown activity</option>
          <option value="archived">Archived only</option>
        </select>
        <select name="new" defaultValue={filters.newOnly} aria-label="Index membership">
          <option value="">All indexed</option>
          <option value="1">New in snapshot</option>
        </select>
        <select name="sort" defaultValue={filters.sort} aria-label="Sort by">
          <option value="stars">Most stars</option>
          <option value="growth">Fastest star growth</option>
          <option value="balanced">Balanced score</option>
          <option value="updated">Recently pushed</option>
        </select>
        <button type="submit">Apply filters</button>
      </form>
      {failed && <p role="alert">Could not load the search index. <button type="button" onClick={() => retry((n) => n + 1)}>Try again</button></p>}

      <div className="results-toolbar">
        <span aria-live="polite">{failed ? "Search unavailable" : loading ? "Loading full snapshot index…" : `${total.toLocaleString()} matching repositories (page ${filters.page})`}</span>
        {hasActiveQuery && (
          <button type="button" className="upstream" onClick={() => applyFilters({ q: "", topic: "", language: "", category: "", minStars: "", license: "", status: "all", newOnly: "", sort: "stars", page: 1, withRepo: "" })}>
            Reset filters
          </button>
        )}
      </div>

      <div className="results">
        {results.map((repo) => (
          <article className="card" key={repo.n}>
            <div className="card-head">
              <h2>
                <Link prefetch={false} href={repoPath(repo)}>{repo.n}</Link>
              </h2>
              <span className="stars">★ {repo.s.toLocaleString()}</span>
            </div>
            <p>{repo.d || "No description provided upstream."}</p>
            <div className="meta">
              {repo.sd !== null && (
                <span>{repo.sd.toLocaleString("en", { signDisplay: "exceptZero" })} stars since previous snapshot</span>
              )}
              {filters.sort === "balanced" && <span>Score {repo.sc}/100</span>}
              <span>{repo.l || "No declared language"}</span>
              {repo.t.map((t) => <span key={t}>{t}</span>)}
            </div>
            <div className="results-toolbar">
              {filters.withRepo ? (
                <Link prefetch={false} className="upstream" href={`/compare?${new URLSearchParams({ a: filters.withRepo, b: repo.n })}`}>
                  Compare pair
                </Link>
              ) : (
                <button type="button" className="upstream" onClick={() => applyFilters({ withRepo: repo.n })}>
                  Compare +
                </button>
              )}
              {safeGithub(repo.u) && (
                <a className="upstream" href={repo.u} rel="noreferrer" target="_blank">
                  View upstream on GitHub ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="actions">
        {filters.page > 1 && (
          <button type="button" className="button secondary" onClick={() => applyFilters({ page: filters.page - 1 })}>
            ← Previous
          </button>
        )}
        {filters.page * 20 < total && (
          <button type="button" className="button" onClick={() => applyFilters({ page: filters.page + 1 })}>
            Next →
          </button>
        )}
      </div>

      {!failed && !loading && !results.length && (
        <div className="empty-state">
          <span className="empty-code">NO_MATCH / 204</span>
          <h2>No repositories match these constraints.</h2>
          <p>Try a broader name, remove a filter, or lower the minimum star threshold.</p>
          <button type="button" className="button secondary" onClick={() => applyFilters({ q: "", topic: "", language: "", category: "", minStars: "", license: "", status: "all", newOnly: "", sort: "stars", page: 1 })}>
            Reset discovery
          </button>
        </div>
      )}

      <p className="disclaimer">
        Snapshot: {generatedAt}. GitHub is the upstream source for current repository facts.
      </p>
    </div>
  );
}
