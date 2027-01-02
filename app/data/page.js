import { pageMeta } from "../../lib/metadata";
import { hubPath } from "../../lib/hub-path.mjs";
import { DatasetStructuredData } from "../seo-schema";
import stats from "../../data/statistics.json";
import manifest from "../../data/manifest.json";
import Editions from "../editions";
import { Console } from "./controls";
import { updated, summary, origin } from "../../lib/daily";
export const metadata = pageMeta(
  "/data",
  "GitHub repository datasets and API",
  "Download weekly GitHub snapshots and daily discoveries in JSON or CSV. Compare coverage, check collection dates and try the public API.",
);
export default function DataPage() {
  const resources = [
    [
      "Canonical dataset",
      "Primary machine-readable repository snapshot.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/repositories.json",
    ],
    [
      "CSV export",
      "Tabular export for spreadsheet and ETL workflows.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/repositories.csv",
    ],
    [
      "Schema",
      "JSON Schema for repository records.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/schema/repository.schema.json",
    ],
    [
      "Manifest",
      "Snapshot identity, versions, provenance, and integrity hashes.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/manifest.json",
    ],
    [
      "Statistics",
      "Aggregate counts and distributions for the snapshot.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/statistics.json",
    ],
    [
      "Changes",
      "Snapshot-to-snapshot change information when published.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/changes.json",
    ],
    [
      "Sync audit",
      "Synchronization metadata for the published snapshot.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/sync.json",
    ],
    [
      "Dataset metadata",
      "Scope, provenance, licensing, and distribution metadata.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/dataset.json",
    ],
    [
      "Methodology",
      "Collection, normalization, validation, and limitations.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/docs/methodology.md",
    ],
    [
      "Data dictionary",
      "Definitions for fields exposed by the registry.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/docs/data-dictionary.md",
    ],
    [
      "Star changes",
      "Star deltas aligned to weekly repository order.",
      "https://github.com/SamoTech/RepoSource-Registry/blob/main/data/momentum.json",
    ],
    [
      "Agent guide",
      "Source links and interpretation guidance.",
      hubPath("/llms.txt"),
    ],
    [
      "Full reference",
      "Combined methodology, API examples and field definitions.",
      hubPath("/llms-full.txt"),
    ],
  ];
  const daily = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "RepoSource daily GitHub discoveries",
    description: summary,
    url: origin + "/daily",
    dateModified: updated,
    distribution: ["json", "csv"].map((ext) => ({
      "@type": "DataDownload",
      encodingFormat: ext === "csv" ? "text/csv" : "application/json",
      contentUrl: origin + "/api/v1/daily" + (ext === "csv" ? ".csv" : ""),
    })),
  };
  return (
    <div className="shell page hub">
      <DatasetStructuredData stats={stats} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(daily).replace(/</g, "\\u003c"),
        }}
      />
      <div className="section-kicker">Open data / Downloads</div>
      <h1>Repository data hub</h1>
      <p className="lead small">
        Use daily discoveries to find active projects and the weekly index for
        analysis. A repository can appear in both. Each count belongs to its own
        collection.
      </p>
      <Editions />
      <Console />
      <section className="reference">
        <div className="section-kicker">
          Weekly dataset {manifest.dataset_version} · Schema{" "}
          {manifest.schema_version}
        </div>
        <h2>Sources and documentation</h2>
        <p>
          Use the manifest to verify exports. For current project details,
          follow the GitHub link in each record. When citing this dataset, include
          the edition’s collection timestamp, dataset version, schema version
          and the file you used.
        </p>
        {resources.map(([name, desc, url]) => (
          <a key={name} href={url}>
            <strong>{name}</strong>
            <span>{desc}</span>
            <code>{url.split("/").pop()}</code>
            <b>↗</b>
          </a>
        ))}
      </section>
    </div>
  );
}
