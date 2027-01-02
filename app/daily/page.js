import Filter from "./filter";
import {
  updated,
  items,
  stamp,
  bands,
  origin,
  summary,
  source,
} from "../../lib/daily";
import Link from "next/link";
import { hubPath } from "../../lib/hub-path.mjs";
import { pageMeta } from "../../lib/metadata";
const url = origin + "/daily";
const title = "Daily GitHub discoveries by star count";
const dailyMetadata = pageMeta("/daily", title, summary);
export const metadata = {
  ...dailyMetadata,
  alternates: {
    ...dailyMetadata.alternates,
    types: { "application/json": origin + "/api/v1/daily" },
  },
};

const questions = [
  [
    "How are repositories selected?",
    "GitHub Search returns up to 100 public repositories per star range, ordered by stars. Each must have a recent push. Forks and archived repositories are excluded. A push can be a documentation change.",
  ],
  [
    "When does the list change?",
    "Collection is scheduled for 06:43 UTC each day. The timestamp shows the last published collection. A rerun replaces that date’s edition. We check both GitHub repository IDs and case-insensitive names to suppress repeats.",
  ],
  [
    "How does this differ from the weekly index?",
    "Daily discovery includes projects starting at 100 stars. The weekly index starts at 2,000 stars and tracks changes between snapshots. A project can appear in both. Neither list rates code quality.",
  ],
];
export default function Daily() {
  const ordered = bands.flatMap((b) => b.rows);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url,
        name: title,
        description: summary,
        dateModified: updated,
        isBasedOn: source,
        mainEntity: { "@id": url + "#list" },
        isPartOf: { "@type": "WebSite", url: origin },
      },
      {
        "@type": "ItemList",
        "@id": url + "#list",
        numberOfItems: items.length,
        itemListElement: ordered.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: r.full_name,
          url: "https://github.com/" + r.full_name,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: ["Home", "Daily discoveries"].map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: i ? url : origin,
        })),
      },
    ],
  };
  return (
    <article className="shell page daily">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Link className="back" href="/">
        Home
      </Link>{" "}
      / Daily discoveries
      <h1>Daily GitHub discoveries</h1>
      <p className="lead small">{summary}</p>
      <p>
        Collected <time dateTime={updated}>{stamp}</time> ·{" "}
        <a href={source}>Collection runs</a> ·{" "}
        <a href={hubPath("/api/v1/daily")}>JSON</a> ·{" "}
        <a href={hubPath("/api/v1/daily.csv")}>CSV</a> ·{" "}
        <Link href="/data">Data hub</Link>
      </p>
      <Filter count={items.length} />
      <div className="chips">
        {bands.map((b) => (
          <a className="chip" key={b.min} href={"#stars-" + b.min}>
            {b.label} stars <b>{b.rows.length}</b>
          </a>
        ))}
      </div>
      {bands.map((b) => (
        <section key={b.min} id={"stars-" + b.min}>
          <h2>{b.label} stars</h2>
          {!b.rows.length && <p>No new matches after removing repeats.</p>}
          <ul className="daily-list">
            {b.rows.map((r) => (
              <li key={r.id}>
                <a href={"https://github.com/" + r.full_name} rel="noreferrer">
                  {r.full_name} ↗
                </a>
                <small>
                  ★ {r.stars.toLocaleString("en-US")}{" "}
                  {r.language && " · " + r.language} · Pushed{" "}
                  {r.pushed_at.slice(5, 16).replace("T", " ")} UTC
                </small>
                {r.description && <p>{r.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="daily-info">
        <h2>About this selection</h2>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link href="/search">Explore the weekly index →</Link>
      </section>
    </article>
  );
}
