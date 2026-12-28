# Vercel public discovery

RepoSource Registry is deployed to Vercel as a lightweight public discovery interface around the existing open dataset.

## Architecture

The GitHub repository remains the source project and canonical data distribution. The Vercel application is a presentation/discovery layer. It does not create a separate database and it does not replace the collection pipeline.

Next.js reads the local snapshot and builds an in-memory search index once per server process. Rebuild and redeploy after a sync to pick up new data. See [Discovery](discovery.md) for the API and offline client.

## Routes

- `/` — product overview, current statistics, language/category exploration, and trust model.
- `/search` — server-rendered search, language/category/topic filters, minimum-star filter, sorting, and result links.
- `/repo/[owner]/[name]` — snapshot detail view for an individual repository.
- `/data` — canonical dataset, CSV, schema, manifest, statistics, change/sync metadata, methodology, and agent resources.
- `/robots.txt` — generated crawler rules.
- `/sitemap.xml` — generated for the public web origin.

## Search indexing

| URLs | Indexing signals |
| --- | --- |
| Home, daily discoveries, default search, data, research and quality | Each returns 200 and declares its own canonical. Tracking parameters and explicit default search options point to the clean `/search` URL. |
| Filtered search, non-default sort, pagination, comparison state and comparison pages | `noindex, follow`. Crawlers can fetch these URLs and read the directive. |
| Repository details | Existing records are eligible for indexing. URL variants with different case redirect with 308 to the snapshot’s spelling. Missing records return 404 without a canonical. |
| API responses and the two agent reference files | `X-Robots-Tag: noindex`. The same public URLs and response formats are available to clients. |

The static sitemap includes the six landing pages and up to 1,000 non-archived repository records with a non-blank description, in registry order. Repository detail pages render on demand. The limit controls which repository URLs the sitemap advertises. Review Search Console coverage and Vercel usage before expanding it. Sitemap timestamps use the published edition dates for the landing pages that display those editions. Repository entries omit `lastmod` because the registry does not track a page-level modification date.

After deploying, inspect the clean search landing page, a tracking-only variant, a filtered search, a comparison and representative repository pages from inside and outside the sitemap. Compare both the declared canonical and Google’s selected canonical when available. Use examples from the Page Indexing report to distinguish intended exclusions from affected landing pages. Before increasing sitemap coverage, measure indexing of the current cohort and compare crawl requests and hosting usage against the baseline.

## Local development

Requirements: Node.js compatible with the selected Next.js release.

```bash
npm install
npm run dev
```

Open the local development URL shown by Next.js.

## Production build

```bash
npm install
npm run build
python3 tools/check_daily_build.py
python3 tools/check_indexing_build.py
npm start
```

The build does not regenerate the RepoSource dataset and does not invoke GitHub Search.

## Vercel deployment

The repository is structured for Vercel's automatic Next.js detection. The simplest deployment path is to import `SamoTech/RepoSource-Registry` into Vercel and use the repository's `main` branch.

No environment variables are required for the core application. The public origin used by canonical URLs and the sitemap lives in `lib/metadata.js`.

The project does not contain deployment credentials or tokens.

## Caching and dataset loading

The server reads the canonical dataset and momentum file together. Browsers receive only a page of results. Successful JSON responses allow five minutes of browser caching and one hour of shared caching.

## Security

Repository metadata is treated as untrusted input and rendered through React escaping. Upstream repository URLs are validated before they are exposed as repository links. No credentials are required by the frontend. The application contains no authentication or user-submitted HTML surface.

## Privacy

The application does not require an account and does not add invasive analytics by default. Discovery requests are used only to render the public interface; no personal profile is required to consume the dataset.

## Limitations

- Search is limited to the published snapshot and is not live GitHub Search.
- The canonical dataset is large, so the first uncached server request can be materially more expensive than a small static page.
- Search pages show 20 results. The API supports 1 to 100 results per page.
- Snapshot values such as stars, descriptions, and topics can change upstream.
- The website is not the authoritative source for current repository facts.

## Future improvements

Only if actual usage justifies them:

- compact generated search indexes;
- static popular-repository views;
- language/topic browsing pages with meaningful content;
- performance measurement with privacy-respecting telemetry;
- richer visualization and research workflows.

The public dataset remains directly accessible regardless of whether these features are implemented. Paid API access is not part of the architecture or monetization strategy.
