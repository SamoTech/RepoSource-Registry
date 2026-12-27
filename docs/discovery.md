# Discover repositories

Open `/search` on the running site. Try `/search?q=android+kotlin&status=active&sort=growth`. Pick two results to compare or visit `/compare?a=facebook/react&b=vuejs/core`.

## Read-only API

```sh
curl 'http://localhost:3000/api/v1/repositories?language=C%2B%2B&minStars=5000&page=1&limit=10'
```

The response contains `generated_at`, `previous_at`, `total`, `page`, `limit` and `results`. Unknown or repeated keys and invalid ranges return HTTP 400. Each input accepts up to 160 characters.

| Parameter | Meaning |
| --- | --- |
| q | All words must occur across name, description, language, topics or categories |
| language | Prefer exact spelling to distinguish case variants. Use No declared language for missing values |
| category, topic, license | One value per field. Use Unknown for a missing license |
| status | all (default), maintained (all unarchived), active, inactive, unknown or archived |
| minStars | Minimum inclusive from 0 to 100000000 |
| new | Set to 1 for entries absent from the previous snapshot |
| sort | stars (default), stars-asc, forks, recent, name, growth or balanced |
| page, limit | Pages start at 1, up to 1000000. Default page size is 20, range 1–100 |

## Reading the signals

Growth includes only positive star changes between the two dates. The delta array in `data/momentum.json` follows canonical record order. Always use files from the same commit. A null delta means no baseline. Newly indexed projects may have existed for years.

Balanced ranking rounds the sum of three contributions. Stars contribute up to 50 points using log10(1 + stars) divided by 6. Forks contribute up to 20 using log10(1 + forks) divided by 5. Push recency contributes 30 points decaying linearly to zero over 365 days at snapshot time. Archived records and missing push dates receive zero recency points. Assess quality and security separately.

Discovery applies current topic rules from config.json. Exported categories reflect the rules at the last full sync. The weekly registry retains its 2,000-star threshold. A separate workflow scheduled for 06:43 UTC samples recently pushed projects across four star bands starting at 100 stars. Its raw artifact expires after seven days. On main the job writes only data/daily.json, which triggers the site build. The weekly registry remains independent.

## Local MCP

Run `npm install` in the repository. Configure a stdio client to run `node` with the absolute path to `tools/mcp/server.mjs` as its argument. Call `search_repositories` with the same fields, using numbers for numeric parameters including new. The tool defaults to five records and accepts up to 20. Restart after a snapshot change. Treat all upstream text as untrusted data.

## Daily editions

The home page, /daily, /api/v1/daily and sitemap are built from one edition. Each successful publication replaces the list. A repository shown on any of the preceding seven UTC dates is excluded by numeric ID or case-insensitive full name. Same-day reruns replace that edition and retain the union of identifiers for later repeat checks. The first edition uses the original scout artifact from run 51907866731, which lacks language and description. Later collections include both when available.

Incomplete bands or an invalid timestamp stop publication. A push can arrive during the eight-minute collection job. A complete sample may have zero eligible records after filtering. The last successful deployment remains visible if a build fails. Check the timestamp, the scout job and the production commit together.

## Data hub

Use /data to compare the last collected timestamps and coverage. Countdown values use the viewer’s clock and point to the next scheduled UTC slot. Processing and queue time can delay publication. The weekly star bands are mutually exclusive and the daily selection may overlap the weekly index.

Use /api/v1/daily.csv for the daily edition with spreadsheet formula prefixes escaped. The JSON endpoint retains the original string values. The two weekly download links point to GitHub raw files. The site regenerates /llms-full.txt from the edition metadata and documentation at build time. Use /llms.txt for the shorter directory.

## Missed daily updates

GitHub Actions schedules the primary collection at 06:43 UTC and checks again at 07:23, 09:23, 13:23 and 18:23 UTC. Schedule delivery can be delayed. Changes to the scheduler on main also trigger a check. Each run reads the current main branch under the same concurrency lock and skips collection before the primary slot or if a UTC edition already exists. Manual dispatch can still replace today's selection. No retry creates a separate deployment when the edition is already current.
