import { pageMeta } from "../../../../lib/metadata";
import {notFound} from "next/navigation";
import Link from "next/link";
import { getDataset, getStats, findRepository, isSafeGithubUrl } from "../../../../lib/registry";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { owner, name } = await params;
  const dataset = await getDataset();
  const repo = findRepository(dataset.repositories || [], owner, name);
  const canonical = "/repo/" + (repo ? repo.full_name : [owner, name].map(encodeURIComponent).join("/"));
  return repo
    ? pageMeta(canonical, repo.full_name, (repo.description || `RepoSource Registry snapshot for ${repo.full_name}.`).slice(0, 180))
    : { title: "Repository not found", description: "The repository is not present in the current RepoSource Registry snapshot.", alternates: { canonical }, robots: { index: false, follow: false } };
}

export default async function RepositoryPage({ params }) {
  const { owner, name } = await params;
  const [dataset, stats] = await Promise.all([getDataset(), getStats()]);
  const repo = findRepository(dataset.repositories || [], owner, name);
  if (!repo) notFound();

  const stars = Number(repo.stars);
  const facts = [
    ["Star change", repo.star_delta === null ? "No baseline" : repo.star_delta.toLocaleString("en",{signDisplay:"exceptZero"})],
    ["Primary language", repo.primary_language || "Not declared"],
    ["Stars", Number.isFinite(stars) ? stars.toLocaleString() : "Not recorded"],
    ["Forks", Number.isFinite(Number(repo.forks)) ? Number(repo.forks).toLocaleString() : "Not recorded"],
    ["Open issues", Number.isFinite(Number(repo.open_issues)) ? Number(repo.open_issues).toLocaleString() : "Not recorded"],
    ["License", repo.license || "Not declared"],
    ["Activity", repo.activity_status || "Not recorded"],
    ["Star band", repo.popularity_band || "Not recorded"],
    ["Archived", repo.archived ? "Yes" : "No"],
  ];
  const upstreamUrl = isSafeGithubUrl(repo.html_url) ? repo.html_url : null;

  return <div className="shell page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebPage",
      url: "https://repo-source-registry.vercel.app/repo/" + repo.full_name,
      name: repo.full_name, dateModified: stats.generated_at,
      isBasedOn: upstreamUrl || undefined,
      about: { "@type": "CreativeWork", name: repo.full_name, url: upstreamUrl || undefined,
        description: repo.description || undefined, keywords: repo.topics }
    }).replace(/</g, "\\u003c") }} />
    <Link href="/search" className="back">← Back to discovery</Link>
    <div className="repo-detail">
      <div className="detail-topline"><span className="section-kicker">REGISTRY SNAPSHOT</span><span className="record-label">SOURCE: GITHUB</span></div>
      <h1>{repo.full_name}</h1>
      <p className="lead small">{repo.description || "No description provided in the snapshot."}</p>
      <div className="actions">{upstreamUrl && <a className="button" href={upstreamUrl} rel="noreferrer">View upstream on GitHub ↗</a>}<Link className="button secondary" href={`/compare?a=${encodeURIComponent(repo.full_name)}`}>Compare</Link><span className="heat-tag"><i />{repo.popularity_band || "2k+"} star band</span></div>

      <dl className="facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="topic-list">{(Array.isArray(repo.topics) ? repo.topics : []).map(topic => <span key={topic}>{topic}</span>)}</div>

      <section className="detail-note provenance-note"><span className="section-kicker">VERIFICATION</span><strong>Snapshot first. Upstream always wins for current facts.</strong><p>This record reflects the RepoSource Registry snapshot generated at {stats.generated_at}. Mutable repository fields can change on GitHub after collection.</p></section>
      <section className="detail-note"><span className="section-kicker">REGISTRY PROVENANCE</span><div className="provenance-inline"><span>Source <b>{repo.source || "GitHub"}</b></span><span>Dataset <b>{repo.dataset_version || "—"}</b></span><span>Schema <b>{repo.schema_version || "—"}</b></span><span>Indexed <b>{repo.indexed_at || "—"}</b></span></div></section>
    </div>
  </div>;
}
