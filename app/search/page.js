import Link from "next/link";
import { getStats, isSafeGithubUrl } from "../../lib/registry";

import { registry, search, parseFilters } from "../../lib/discovery.mjs";
export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const hasQuery = Object.keys(params).length > 0;
  return {
    title: "Discover GitHub repositories",
    description:
      "Search and filter the RepoSource Registry snapshot by repository, owner, language, category, topic, or star range.",
    alternates: { canonical: "https://repo-source-registry.vercel.app/search" },
    robots: hasQuery
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

function starBandLabel(band) {
  return band || "2k+";
}

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const index = registry();
  const stats = getStats();
  let filters;
  try {
    filters = parseFilters({ ...params, limit: 20 });
  } catch {
    return (
      <div className="shell page">
        <h1>Invalid filters</h1>
        <Link href="/search">Reset search</Link>
      </div>
    );
  }
  const {
    q,
    language,
    category,
    topic,
    minStars,
    sort,
    status,
    license,
    page,
  } = filters;
  const { total, results } = search(index, filters);
  const languages = Object.keys(stats.languages).sort();
  const categories = [...index.categories.keys()].sort();
  const selected = index.byName.get(
    String(params.with || "").toLowerCase(),
  )?.full_name;
  const hasFilters = Object.keys(params).length > 0;
  const url = (extra = {}, api = false) => {
    const qs = new URLSearchParams({ ...filters, ...extra });
    if (selected && !api) qs.set("with", selected);
    for (const key of [...qs.keys()]) if (!qs.get(key)) qs.delete(key);
    return (api ? "/api/v1/repositories?" : "/search?") + qs;
  };

  return (
    <div className="shell page">
      <div className="section-kicker">DISCOVERY / REGISTRY</div>
      <div className="page-heading">
        <div>
          <h1>Explore repositories</h1>
          <p className="lead small">
            Search the published snapshot by repository, owner, language,
            category, topic, or star range.
          </p>
        </div>
        <div className="page-counter">
          <strong>{stats.repository_count.toLocaleString()}</strong>
          <span>indexed records</span>
        </div>
      </div>

      <div className="chips">
        <Link className="chip" href="/search?sort=growth&status=maintained">
          ↗ Rising stars
        </Link>
        <Link className="chip" href="/search?new=1">
          New to the index
        </Link>
        <Link className="chip" href="/search?status=active&sort=balanced">
          Active projects
        </Link>
        <Link className="chip" href="/compare">
          Compare two
        </Link>
      </div>
      <p>
        Changes from {index.previous_at?.slice(0, 10) || "no baseline"} to{" "}
        {index.generated_at.slice(0, 10)}. Balanced ranking weights stars (50%),
        forks (20%) and push recency (30%).
      </p>
      {selected && (
        <p>
          Comparing with <b>{selected}</b>. Choose another project below.
        </p>
      )}
      <form className="filters explore" action="/search" key={url()}>
        {selected && <input type="hidden" name="with" value={selected} />}
        <label className="filter-search">
          <span className="sr-only">Search text</span>
          <input
            name="q"
            maxLength={160}
            defaultValue={q}
            placeholder="Name, owner, description, topic…"
            aria-label="Search repositories"
          />
        </label>
        <input
          name="topic"
          maxLength={160}
          defaultValue={topic}
          placeholder="Exact topic"
          aria-label="Filter by topic"
        />
        <select
          name="language"
          defaultValue={language}
          aria-label="Filter by language"
        >
          <option value="">All languages</option>
          {languages.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          name="category"
          defaultValue={category}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          name="minStars"
          type="number"
          min="0"
          max="100000000"
          defaultValue={minStars || ""}
          aria-label="Minimum stars"
          placeholder="Minimum stars"
        />
        <input
          name="license"
          maxLength={160}
          defaultValue={license}
          aria-label="License"
          placeholder="License, e.g. MIT"
        />
        <select name="status" defaultValue={status} aria-label="Activity">
          <option value="all">All statuses</option>
          <option value="maintained">Exclude archived</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="unknown">Unknown activity</option>
          <option value="archived">Archived only</option>
        </select>
        <select
          name="new"
          defaultValue={filters.new}
          aria-label="Index membership"
        >
          <option value="">All entries</option>
          <option value="1">New entries only</option>
        </select>
        <select name="sort" defaultValue={sort} aria-label="Sort results">
          <option value="stars">Stars: high to low</option>
          <option value="stars-asc">Stars: low to high</option>
          <option value="name">Repository name</option>
          <option value="recent">Latest push</option>
          <option value="balanced">Balanced</option>
          <option value="growth">Star gains only</option>
          <option value="forks">Most forks</option>
        </select>
        <button type="submit">Apply</button>
      </form>

      <div className="results-toolbar">
        <p className="result-count">
          {total.toLocaleString()} matches · Page {page} of{" "}
          {Math.max(1, Math.ceil(total / 20))}
        </p>
        <a href={url({}, true)}>JSON ↗</a>
        {hasFilters && (
          <Link href="/search" className="clear-link">
            Clear filters ×
          </Link>
        )}
      </div>
      <div className="results">
        {results.map((repo) => {
          const owner =
            repo.owner || String(repo.full_name || "").split("/")[0];
          const name =
            repo.name ||
            String(repo.full_name || "")
              .split("/")
              .pop();
          const stars = Number(repo.stars);
          return (
            <article
              className="repo-card"
              key={repo.repository_id || repo.full_name}
            >
              <div className="repo-head">
                <div>
                  <span className="record-label">
                    {repo.archived
                      ? "ARCHIVED"
                      : repo.activity_status.toUpperCase()}{" "}
                    · {repo.license || "License unspecified"}{" "}
                    {repo.newly_indexed ? " · NEW" : ""}
                  </span>
                  <Link
                    prefetch={false}
                    href={`/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`}
                  >
                    <h2>{repo.full_name || `${owner}/${name}`}</h2>
                  </Link>
                </div>
                <span className="heat-tag">
                  <i />
                  {starBandLabel(repo.popularity_band)} · stars
                </span>
              </div>
              <p>
                {repo.description || "No description provided in the snapshot."}
              </p>
              <div className="meta">
                <span>
                  ★ {Number.isFinite(stars) ? stars.toLocaleString() : "—"}
                </span>
                {repo.star_delta !== null && (
                  <span>
                    {repo.star_delta.toLocaleString("en", {
                      signDisplay: "exceptZero",
                    })}{" "}
                    stars since previous snapshot
                  </span>
                )}
                {sort === "balanced" && (
                  <span>Score {repo.discovery_score}/100</span>
                )}
                <span>{repo.primary_language || "No declared language"}</span>
                {(Array.isArray(repo.topics) ? repo.topics : [])
                  .slice(0, 4)
                  .map((t) => (
                    <span key={t}>{t}</span>
                  ))}
              </div>
              <div className="results-toolbar">
                <Link
                  prefetch={false}
                  className="upstream"
                  href={
                    selected
                      ? "/compare?" +
                        new URLSearchParams({ a: selected, b: repo.full_name })
                      : url({ with: repo.full_name })
                  }
                >
                  {selected ? "Compare pair" : "Compare +"}
                </Link>
                {isSafeGithubUrl(repo.html_url) && (
                  <a className="upstream" href={repo.html_url} rel="noreferrer">
                    View upstream on GitHub ↗
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="actions">
        {page > 1 && (
          <Link className="button secondary" href={url({ page: page - 1 })}>
            ← Previous
          </Link>
        )}
        {page * 20 < total && (
          <Link className="button" href={url({ page: page + 1 })}>
            Next →
          </Link>
        )}
      </div>
      {!results.length && (
        <div className="empty-state">
          <span className="empty-code">NO_MATCH / 204</span>
          <h2>No repositories match these constraints.</h2>
          <p>
            Try a broader name, remove a filter, or lower the minimum star
            threshold.
          </p>
          <Link className="button secondary" href="/search">
            Reset discovery
          </Link>
        </div>
      )}
      <p className="disclaimer">
        Snapshot: {stats.generated_at}. GitHub is the upstream source for
        current repository facts.
      </p>
    </div>
  );
}
