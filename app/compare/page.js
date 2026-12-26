import { pageMeta } from "../../lib/metadata";
import Link from "next/link";
import { registry } from "../../lib/discovery.mjs";
export const metadata = { ...pageMeta("/compare", "Compare repositories", "Compare two GitHub repositories by activity, stars, language, license and forks in the weekly snapshot."), robots: { index: false, follow: true } };
export default async function Compare({ searchParams }) {
  const p = await searchParams;
  const index = registry();
  const names = ["a", "b"].map((k) =>
    String(p[k] || "")
      .trim()
      .slice(0, 160),
  );
  const rows = names.map((n) => index.byName.get(n.toLowerCase()));
  return (
    <div className="shell page">
      <div className="section-kicker">
        COMPARE / {index.generated_at.slice(0, 10)}
      </div>
      <h1>Side by side</h1>
      <p>Enter two full GitHub names, or pick a second project in discovery.</p>
      <form className="filters pair" action="/compare">
        {names.map((name, i) => (
          <input
            required
            key={i}
            name={i ? "b" : "a"}
            defaultValue={name}
            maxLength={160}
            placeholder="owner/repository"
            aria-label={"Repository " + (i + 1)}
          />
        ))}
        <button>Compare</button>
      </form>
      <Link
        className="back"
        href={
          rows[0]
            ? "/search?with=" + encodeURIComponent(rows[0].full_name)
            : "/search"
        }
      >
        ← Choose in discovery
      </Link>
      {names.map((n, i) =>
        n && !rows[i] ? (
          <p key={i}>{n} is missing from this snapshot.</p>
        ) : null,
      )}
      {rows.every(Boolean) && (
        <table className="comparison">
          <thead>
            <tr>
              <th>Metric</th>
              {rows.map((r, i) => (
                <th key={i}>
                  <Link href={"/repo/" + r.full_name}>{r.full_name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries({
              stars: "Stars",
              star_delta: "Star change",
              forks: "Forks",
              primary_language: "Language",
              license: "License",
              pushed_at: "Last push",
              activity_status: "Activity",
              archived: "Archived",
              categories: "Categories",
            }).map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {rows.map((r, i) => (
                  <td key={i}>
                    {key === "pushed_at"
                      ? r[key]?.slice(0, 10) || "—"
                      : key === "archived"
                        ? r.archived
                          ? "Yes"
                          : "No"
                        : r[key]?.toLocaleString("en") || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p>
        Star change since{" "}
        {index.previous_at?.slice(0, 10) || "baseline unavailable"}. A dash
        indicates unavailable data.
      </p>
    </div>
  );
}
