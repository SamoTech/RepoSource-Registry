import dataset from "../dataset.json";
import { siteUrl } from "../lib/metadata";

function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function WebsiteStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "RepoSource Registry",
    description: "Open, machine-readable GitHub repository discovery data.",
    url: siteUrl,
    isAccessibleForFree: true,
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export function DatasetStructuredData({ stats }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "RepoSource Registry",
    description: "Open, machine-readable GitHub repository discovery data published as a documented, reproducible snapshot.",
    url: siteUrl + "/data",
    version: dataset.version,
    dateModified: stats.generated_at,
    license: dataset.license,
    isBasedOn: dataset.isBasedOn,
    keywords: [
      "GitHub repository dataset",
      "GitHub repository discovery",
      "repository metadata",
      "open source ecosystem dataset",
      "machine-readable repository data",
    ],
    sameAs: dataset.sameAs,
    distribution: dataset.distribution.map((download) => ({
      "@type": "DataDownload",
      ...download,
    })),
    isAccessibleForFree: true,
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
