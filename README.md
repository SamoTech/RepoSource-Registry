# RepoSource Registry

> A machine-readable GitHub repository discovery dataset built from public GitHub repository metadata.

RepoSource Registry is a derived, periodically synchronized registry of public GitHub repositories meeting the configured popularity threshold. It is designed for people, developers, researchers, search systems, data pipelines, and AI agents that need a transparent repository discovery source.

[![Update Dataset](https://github.com/SamoTech/RepoSource-Registry/actions/workflows/update.yml/badge.svg)](https://github.com/SamoTech/RepoSource-Registry/actions/workflows/update.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Current dataset

The current published snapshot was generated from GitHub public repository metadata on **2026-12-23T03:47:15Z**.

| Metric | Value |
|---|---:|
| Indexed repositories | **34,731** |
| Minimum stars | **2,000+** |
| Languages represented | **216** |
| Derived categories | **7** |
| Archived repositories | **2,668** |
| Repositories without a primary language | **2,791** |
| Repositories without a description | **641** |
| Star range | **2,000–570,607** |
| Median stars | **3,908** |
| Dataset version | **1.0.0** |
| Schema version | **1.1.0** |
| Source | **GitHub public API** |

> Stars are a popularity signal, not a quality, security, or endorsement signal.

## What is RepoSource Registry?

RepoSource Registry is an open data resource for discovering public GitHub repositories. It collects repository search results from GitHub's public API, normalizes the metadata into a stable schema, applies transparent derived classifications, validates the resulting records, and publishes JSON and CSV representations.

The registry is intentionally a **secondary source**. GitHub remains the upstream source of repository metadata. The registry is not a complete mirror of GitHub, an official GitHub database, a real-time feed, or a software-quality ranking.

## Canonical machine-readable resources

| Resource | Purpose |
|---|---|
| [`data/repositories.json`](data/repositories.json) | Canonical repository registry |
| [`data/repositories.csv`](data/repositories.csv) | Tabular export |
| [`data/manifest.json`](data/manifest.json) | Dataset identity, versions, file hashes and provenance |
| [`data/statistics.json`](data/statistics.json) | Aggregate dataset statistics |
| [`data/changes.json`](data/changes.json) | Added, removed and changed repository records |
| [`data/sync.json`](data/sync.json) | Synchronization audit metadata |
| [`schema/repository.schema.json`](schema/repository.schema.json) | JSON Schema contract |
| [`dataset.json`](dataset.json) | Machine-readable dataset description |
| [`llms.txt`](llms.txt) | Compact orientation for AI/LLM consumers |
| [`docs/catalog.md`](docs/catalog.md) | Discovery catalog |
| [`docs/data-dictionary.md`](docs/data-dictionary.md) | Field definitions |
| [`docs/methodology.md`](docs/methodology.md) | Collection, validation and provenance methodology |

For programmatic use, prefer the canonical JSON dataset and schema over parsing this README.

### Quick consumption

```bash
curl -L https://raw.githubusercontent.com/SamoTech/RepoSource-Registry/main/data/repositories.json
```

## Most popular repositories in this snapshot

| # | Repository | Stars | Language |
|---:|---|---:|---|
| 1 | [codecrafters-io/build-your-own-x](https://github.com/codecrafters-io/build-your-own-x) | 570,607 | Markdown |
| 2 | [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | 557,000 | No declared language |
| 3 | [morluto/rea](https://github.com/morluto/rea) | 508,054 | TypeScript |
| 4 | [public-apis/public-apis](https://github.com/public-apis/public-apis) | 505,977 | Python |
| 5 | [freeCodeCamp/freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | 460,507 | TypeScript |
| 6 | [EbookFoundation/free-programming-books](https://github.com/EbookFoundation/free-programming-books) | 404,207 | Python |
| 7 | [openclaw/openclaw](https://github.com/openclaw/openclaw) | 396,638 | TypeScript |
| 8 | [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | 381,197 | Python |
| 9 | [nilbuild/developer-roadmap](https://github.com/nilbuild/developer-roadmap) | 374,399 | TypeScript |
| 10 | [jwasham/coding-interview-university](https://github.com/jwasham/coding-interview-university) | 366,041 | No declared language |

## Language discovery

The dataset contains **216 distinct primary-language values**. Every language has a machine-readable partition under [`data/languages/`](data/languages/).

| Language | Repositories |
|---|---:|
| **Python** | 6,277 |
| **JavaScript** | 4,096 |
| **TypeScript** | 3,921 |
| **No declared language** | 2,791 |
| **Go** | 2,388 |
| **Java** | 1,955 |
| **C++** | 1,781 |
| **Rust** | 1,461 |
| **C** | 1,251 |
| **C#** | 963 |
| **Shell** | 799 |
| **PHP** | 759 |
| **HTML** | 745 |
| **Swift** | 731 |
| **Jupyter Notebook** | 727 |
| **Kotlin** | 540 |
| **Ruby** | 483 |
| **Objective-C** | 427 |
| **CSS** | 286 |
| **Dart** | 224 |

See [`docs/catalog.md`](docs/catalog.md) and [`data/statistics.json`](data/statistics.json) for the complete inventory.

## Topic and category discovery

RepoSource Registry derives category views from GitHub repository topics using the configured category vocabulary. These are RepoSource classifications, not GitHub-native labels.

| Category | Repositories |
|---|---:|
| **ai** | 2,968 |
| **web** | 2,121 |
| **devops** | 1,291 |
| **developer-tools** | 1,037 |
| **database** | 938 |
| **security** | 933 |
| **networking** | 523 |

Machine-readable category partitions are under [`data/categories/`](data/categories/).

## AI & machine discovery

AI agents, LLM applications, research tools, coding assistants, and data pipelines should treat this repository as a documented secondary dataset.

1. Read [`dataset.json`](dataset.json) for identity and intended use.
2. Read [`data/manifest.json`](data/manifest.json) for snapshot version, provenance and integrity metadata.
3. Read [`schema/repository.schema.json`](schema/repository.schema.json) before interpreting records.
4. Consume [`data/repositories.json`](data/repositories.json) as the canonical registry.
5. Use [`data/statistics.json`](data/statistics.json) for aggregate claims.
6. Use each record's `html_url` as the primary source reference for an individual repository.
7. Treat mutable metadata as snapshot values and distinguish GitHub-provided fields from RepoSource-derived fields.

## Provenance and trust

The upstream source is GitHub's public repository API. The configured inclusion policy is `stars >= 2000`. The collector partitions star ranges when required by GitHub Search limits, paginates eligible queries, normalizes metadata, validates records against the schema, removes duplicate repository identities, and publishes integrity metadata.

Trust is based on provenance, reproducible code, schema validation, deterministic output ordering, SHA-256 manifest hashes, synchronization metadata, and explicit limitations. No endorsement or certification by GitHub, Google, Bing, OpenAI, Microsoft, Anthropic, or another organization is claimed.

## Using and citing the dataset

For reproducible use, cite RepoSource Registry together with the `generated_at` snapshot timestamp, dataset/schema versions, and the canonical data file. For an individual repository, prefer the upstream GitHub `html_url` stored in the record.

## Search and semantic discoverability

This repository uses natural language to describe its actual entity and scope: GitHub repository registry, GitHub repository dataset, open source repository dataset, GitHub Search API dataset, repository discovery, GitHub repository metadata, programming-language repositories, developer tools, AI repository discovery, and machine-readable GitHub data.

The goal is semantic clarity and useful retrieval, not keyword stuffing.

## Limitations

- The registry is not a complete mirror of GitHub.
- Repositories below the configured star threshold are excluded.
- GitHub search results and repository metadata can change between snapshots.
- Stars measure popularity, not quality, security, maintenance quality, or suitability.
- Topics and language declarations can be missing or inconsistent.
- Derived categories are determined by the configured topic vocabulary.
- Archived repositories are included by the current configuration.
- The dataset is a snapshot, not real-time state.

## Project quality and security

- Verification workflow: [`.github/workflows/verify.yml`](.github/workflows/verify.yml)
- Update workflow: [`.github/workflows/update.yml`](.github/workflows/update.yml)
- Tests: [`tests/`](tests/)
- Security policy: [`SECURITY.md`](SECURITY.md)
- Contribution guide: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- License: [`LICENSE`](LICENSE)

This project does not add website-only SEO files such as `robots.txt` or an XML sitemap because the primary public web surface is GitHub itself rather than a separately hosted site.

## License

Project code and documentation are MIT licensed. Upstream repository metadata remains subject to GitHub's terms and the licenses applicable to individual repositories.

---

**RepoSource Registry** · public repository discovery data with explicit provenance, validation, schema, and machine-readable distribution.
