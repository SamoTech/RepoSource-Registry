import { formatDate } from "./editions";
import { hubPath } from "../lib/hub-path.mjs";
import { pageMeta, repositoryPath } from "../lib/metadata";
import { registry } from "../lib/discovery.mjs";
import Link from "next/link";
import { getStats } from "../lib/registry";

import { bands as dailyBands, items, stamp, updated } from "../lib/daily";

export const dynamic = "force-static";

export const metadata = {
  ...pageMeta(
    "/",
    "Explore GitHub repositories by topic, growth and daily activity | RepoSource",
    "Find trending GitHub repositories updated today — compare stars, language, license and weekly growth. Free open dataset, no sign-up.",
  ),
};

export default async function Home() {
  const stats = await getStats();
  const languages = Object.entries(stats.languages || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const categories = [...registry().categories].sort((a, b) => b[1] - a[1]);
  const rising = registry()
    .records.filter((r) => r.star_delta > 0 && !r.archived)
    .sort((a, b) => b.star_delta - a.star_delta)
    .slice(0, 5);
  const top = languages
    .filter(([n]) => n !== "No declared language")
    .slice(0, 5);
  return (
    <div>
      <section className="cover">
        <div className="shell hero-grid">
          <div>
            <div className="eyebrow">
              <span className="signal-dot" /> Open GitHub directory
            </div>
            <h1>
              Find your next <em>GitHub project.</em>
            </h1>
            <p>
              Search {stats.repository_count.toLocaleString("en-US")}{" "}
              repositories, compare projects and track weekly star growth.
            </p>
            <form className="filters quick" action={hubPath("/search")}>
              <input
                name="q"
                aria-label="Search repositories"
                maxLength={160}
                placeholder="Search GitHub projects"
              />
              <button>Search →</button>
            </form>
            <div className="shortcuts">
              <Link href="/daily">
                Daily picks <b>{items.length}</b>
              </Link>
              <Link href="/collections/mcp-and-ai-agents">
                MCP &amp; AI Agents
              </Link>
              <Link href="/search?sort=growth">Rising stars ↗</Link>
              <Link href="/data">Get the data ↓</Link>
            </div>
          </div>
          <aside className="language-chart">
            <div className="edition-title">
              <h2>Top languages</h2>
              <span>Weekly</span>
            </div>
            {top.map(([name, n]) => (
              <Link
                prefetch={false}
                key={name}
                href={"/search?language=" + encodeURIComponent(name)}
              >
                <span>{name}</span>
                <i>
                  <b style={{ width: (100 * n) / top[0][1] + "%" }} />
                </i>
                <strong>{n.toLocaleString("en-US")}</strong>
              </Link>
            ))}
            <small>
              Repositories by primary language ·{" "}
              {formatDate(stats.generated_at).split(",")[0]}
            </small>
          </aside>
        </div>
      </section>
      <section className="shell highlights">
        {[
          ["Weekly index", stats.repository_count, "/search"],
          ["Daily discoveries", items.length, "/daily"],
          ["Language groups", Object.keys(stats.languages).length, "/data"],
          ["Categories", categories.length, "#categories"],
        ].map(([name, n, url]) => (
          <Link href={url} key={name}>
            <span>{name}</span>
            <strong>{n.toLocaleString("en-US")}</strong>
          </Link>
        ))}
      </section>
      <section className="shell daily-preview">
        <div className="section-kicker">
          DAILY DISCOVERY · <time dateTime={updated}>{stamp}</time>
        </div>
        <h2>
          <Link href="/daily">Recently updated on GitHub</Link>
        </h2>
        <p>
          {items.length} distinct projects in the latest edition. One pick per
          star range is shown below.
        </p>
        <ul className="daily-list">
          {dailyBands
            .map((b) => ({
              ...b,
              pick: b.rows.find(
                (r) =>
                  r.language != null &&
                  !/https?:\/\//i.test(r.description || ""),
              ),
            }))
            .filter((b) => b.pick)
            .map(({ min, label, pick: r }) => (
              <li key={min}>
                <small>{label} stars</small>
                <a href={"https://github.com/" + r.full_name}>
                  {r.full_name} ↗
                </a>
                {r.description && (
                  <p>
                    {r.description.slice(0, 115)}
                    {r.description.length > 115 ? "…" : ""}
                  </p>
                )}
              </li>
            ))}
        </ul>
        <Link href="/daily" className="button">
          Browse daily discoveries →
        </Link>
      </section>

      <section className="shell dashboard">
        <div>
          <div className="section-kicker">Weekly movers</div>
          <h2>Most stars gained</h2>
          <p>
            {registry().previous_at?.slice(0, 10)} to{" "}
            {stats.generated_at.slice(0, 10)} · Unarchived projects
          </p>
          {rising.map((r) => (
            <Link
              prefetch={false}
              className="mover"
              key={r.full_name}
              href={repositoryPath(r)}
            >
              {r.full_name}
              <b>+{r.star_delta.toLocaleString("en-US")} ★</b>
            </Link>
          ))}
          <Link
            className="plain-link"
            href="/search?sort=growth&status=maintained"
          >
            All rising projects →
          </Link>
        </div>
        <div id="categories">
          <div className="section-kicker">Explore by topic</div>
          <h2>{categories.length} categories</h2>
          <div className="chips">
            {categories.map(([name, count]) => (
              <Link
                prefetch={false}
                key={name}
                href={"/search?category=" + encodeURIComponent(name)}
                className="chip"
              >
                {name} <b>{count.toLocaleString("en-US")}</b>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="shell section callout">
        <div>
          <div className="section-kicker">Data hub</div>
          <h2>Build with the registry</h2>
          <p>
            Download snapshots, check how the data was collected or test the
            API.
          </p>
        </div>
        <Link href="/data" className="button">
          Open data hub →
        </Link>
      </section>
    </div>
  );
}
