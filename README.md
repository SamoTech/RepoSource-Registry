# RepoSource Registry

> A machine-readable GitHub repository discovery dataset built from public GitHub repository metadata.

RepoSource Registry is a derived, periodically synchronized registry of public GitHub repositories meeting the configured popularity threshold. It is designed for people, developers, researchers, search systems, data pipelines, and AI agents that need a transparent repository discovery source.

[![Update Dataset](https://github.com/SamoTech/RepoSource-Registry/actions/workflows/update.yml/badge.svg)](https://github.com/SamoTech/RepoSource-Registry/actions/workflows/update.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Current dataset

The current published snapshot was generated from GitHub public repository metadata on **2026-12-28T09:56:43Z**.

| Metric | Value |
|---|---:|
| Indexed repositories | **34,836** |
| Minimum stars | **2,000+** |
| Languages represented | **216** |
| Derived categories | **35** |
| Archived repositories | **2,678** |
| Repositories without a primary language | **2,798** |
| Repositories without a description | **647** |
| Star range | **2,000–571,657** |
| Median stars | **3,907** |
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
| 1 | [codecrafters-io/build-your-own-x](https://github.com/codecrafters-io/build-your-own-x) | 571,657 | Markdown |
| 2 | [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | 559,794 | No declared language |
| 3 | [morluto/rea](https://github.com/morluto/rea) | 513,282 | TypeScript |
| 4 | [public-apis/public-apis](https://github.com/public-apis/public-apis) | 506,766 | Python |
| 5 | [freeCodeCamp/freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | 460,654 | TypeScript |
| 6 | [EbookFoundation/free-programming-books](https://github.com/EbookFoundation/free-programming-books) | 404,496 | Python |
| 7 | [openclaw/openclaw](https://github.com/openclaw/openclaw) | 396,953 | TypeScript |
| 8 | [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | 381,798 | Python |
| 9 | [nilbuild/developer-roadmap](https://github.com/nilbuild/developer-roadmap) | 374,700 | TypeScript |
| 10 | [jwasham/coding-interview-university](https://github.com/jwasham/coding-interview-university) | 366,202 | No declared language |

## Language discovery

The dataset contains **216 distinct primary-language values**. Every language has a machine-readable partition under [`data/languages/`](data/languages/).

| Language | Repositories |
|---|---:|
| **Python** | 6,289 |
| **JavaScript** | 4,104 |
| **TypeScript** | 3,942 |
| **No declared language** | 2,798 |
| **Go** | 2,401 |
| **Java** | 1,957 |
| **C++** | 1,787 |
| **Rust** | 1,480 |
| **C** | 1,259 |
| **C#** | 965 |
| **Shell** | 796 |
| **PHP** | 759 |
| **HTML** | 753 |
| **Swift** | 735 |
| **Jupyter Notebook** | 726 |
| **Kotlin** | 542 |
| **Ruby** | 483 |
| **Objective-C** | 428 |
| **CSS** | 286 |
| **Dart** | 225 |

See [`docs/catalog.md`](docs/catalog.md) and [`data/statistics.json`](data/statistics.json) for the complete inventory.

## Topic and category discovery

RepoSource Registry derives category views from GitHub repository topics using the configured category vocabulary. These are RepoSource classifications, not GitHub-native labels.

| Category | Repositories |
|---|---:|
| **ai** | 2,971 |
| **web** | 2,129 |
| **devops** | 1,300 |
| **android** | 1,228 |
| **ai-agents** | 1,082 |
| **developer-tools** | 1,043 |
| **database** | 940 |
| **security** | 938 |
| **ios** | 752 |
| **mcp** | 693 |
| **api** | 574 |
| **mobile** | 569 |
| **self-hosted** | 536 |
| **networking** | 524 |
| **desktop** | 478 |
| **design** | 430 |
| **computer-vision** | 412 |
| **nlp** | 394 |
| **data-science** | 388 |
| **video** | 387 |
| **observability** | 375 |
| **automation** | 355 |
| **visualization** | 351 |
| **cloud** | 342 |
| **editors** | 340 |
| **audio** | 306 |
| **testing** | 305 |
| **games** | 276 |
| **education** | 242 |
| **documentation** | 217 |
| **iot** | 193 |
| **embedded** | 135 |
| **robotics** | 132 |
| **operating-systems** | 118 |
| **data-engineering** | 86 |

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

Explore the [search portal](https://ossama-hashim.cv/tools/repo-registry/search) or read the [discovery guide](docs/discovery.md) for the JSON API, star changes, comparison and local MCP server.

## License

Project code and documentation are MIT licensed. Upstream repository metadata remains subject to GitHub's terms and the licenses applicable to individual repositories.

---

**RepoSource Registry** · public repository discovery data with explicit provenance, validation, schema, and machine-readable distribution.

## Hub integration

[Hub governance and public route](HUB-INTEGRATION.md) · [Deployment](DEPLOYMENT.md) · [Recovery](RECOVERY.md)
