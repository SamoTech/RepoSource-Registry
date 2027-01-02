import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { hubPath } from "../../../lib/hub-path.mjs";
import { pageMeta, repositoryPath, siteUrl } from "../../../lib/metadata";
import { getStats } from "../../../lib/registry";

export const dynamic = "force-static";

const PAGE_PATH = "/collections/mcp-and-ai-agents";
const PAGE_URL = `${siteUrl}${PAGE_PATH}`;

function readCategory(slug) {
  const filePath = path.join(process.cwd(), "data", "categories", `${slug}.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const mcpData = readCategory("mcp");
const aiAgentsData = readCategory("ai-agents");

const TITLE = "Open-Source MCP Servers & AI Agents Collection";
const DESCRIPTION = `Curated snapshot of ${mcpData.repository_count.toLocaleString("en-US")} Model Context Protocol (MCP) and ${aiAgentsData.repository_count.toLocaleString("en-US")} AI Agent GitHub repositories (2,000+ stars), plus local stdio MCP server setup and /llms-full.txt.`;

export const metadata = {
  ...pageMeta(PAGE_PATH, TITLE, DESCRIPTION),
};

const mcpConfigSnippet = JSON.stringify(
  {
    mcpServers: {
      reposource: {
        command: "node",
        args: ["tools/mcp/server.mjs"],
      },
    },
  },
  null,
  2,
);

function RepoSection({ id, kicker, title, categorySlug, totalCount, repos }) {
  return (
    <section className="section" id={id}>
      <div className="section-kicker">
        {kicker} · {totalCount.toLocaleString("en-US")} REPOSITORIES
      </div>
      <h2>{title}</h2>
      <p>
        Top non-archived public GitHub repositories in the{" "}
        <code>{categorySlug}</code> category ranked by stars from the current
        reproducible snapshot.{" "}
        <Link href={`/search?category=${encodeURIComponent(categorySlug)}`}>
          Explore all {totalCount.toLocaleString("en-US")} {categorySlug} repos
          →
        </Link>
      </p>
      <ul className="daily-list">
        {repos.map((repo) => (
          <li key={repo.repository_id || repo.full_name}>
            <small>
              ★ {Number(repo.stars || 0).toLocaleString("en-US")}
              {repo.primary_language ? ` · ${repo.primary_language}` : ""}
              {repo.license ? ` · ${repo.license}` : ""}
            </small>
            <Link prefetch={false} href={repositoryPath(repo)}>
              {repo.full_name}
            </Link>{" "}
            <a href={repo.html_url} rel="noreferrer">
              GitHub ↗
            </a>
            {repo.description && (
              <p>
                {repo.description.slice(0, 180)}
                {repo.description.length > 180 ? "…" : ""}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function McpAndAiAgentsCollectionPage() {
  const stats = await getStats();
  const topMcp = (mcpData.repositories || [])
    .filter((r) => !r.archived)
    .slice(0, 20);
  const topAgents = (aiAgentsData.repositories || [])
    .filter((r) => !r.archived)
    .slice(0, 20);

  const combinedTop = [...topMcp.slice(0, 10), ...topAgents.slice(0, 10)];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        dateModified: stats.generated_at,
        mainEntity: { "@id": `${PAGE_URL}#list` },
        isPartOf: { "@type": "WebSite", url: siteUrl },
      },
      {
        "@type": "ItemList",
        "@id": `${PAGE_URL}#list`,
        numberOfItems: combinedTop.length,
        itemListElement: combinedTop.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: r.full_name,
          url: `${siteUrl}${repositoryPath(r)}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "MCP & AI Agents",
            item: PAGE_URL,
          },
        ],
      },
    ],
  };

  return (
    <article className="shell page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <div className="section-kicker">CURATED COLLECTION · MODEL CONTEXT PROTOCOL &amp; AGENTS</div>
      <div className="page-heading">
        <div>
          <h1>Open-Source MCP Servers &amp; AI Agents</h1>
          <p className="lead small">
            Explore {mcpData.repository_count.toLocaleString("en-US")} Model
            Context Protocol (<code>mcp</code>) and{" "}
            {aiAgentsData.repository_count.toLocaleString("en-US")} AI Agent (
            <code>ai-agents</code>) GitHub repositories with 2,000+ stars from
            the verified RepoSource Registry snapshot, or query the entire{" "}
            {stats.repository_count.toLocaleString("en-US")}-repository dataset
            offline via our local stdio MCP server.
          </p>
        </div>
        <div className="page-counter">
          <strong>
            {(
              mcpData.repository_count + aiAgentsData.repository_count
            ).toLocaleString("en-US")}
          </strong>
          <span>MCP + AI Agent records</span>
        </div>
      </div>

      <div className="chips" style={{ marginTop: "1rem" }}>
        <a className="chip" href="#mcp-repos">
          MCP Repositories <b>{mcpData.repository_count.toLocaleString("en-US")}</b>
        </a>
        <a className="chip" href="#ai-agents-repos">
          AI Agents <b>{aiAgentsData.repository_count.toLocaleString("en-US")}</b>
        </a>
        <a className="chip" href="#local-mcp-server">
          Local stdio MCP Server
        </a>
        <a className="chip" href={hubPath("/llms-full.txt")}>
          /llms-full.txt ↗
        </a>
      </div>

      <section className="section two-col" id="local-mcp-server">
        <div>
          <div className="section-kicker">LOCAL STDIO MCP SERVER</div>
          <h2>Query RepoSource offline from Claude, Cursor, or any MCP client.</h2>
          <p>
            RepoSource Registry ships a read-only local stdio Model Context
            Protocol server at <code>tools/mcp/server.mjs</code> exposing the{" "}
            <code>search_repositories</code> tool across all{" "}
            {stats.repository_count.toLocaleString("en-US")} indexed GitHub
            repositories — no API keys, rate limits, or external network calls
            required.
          </p>
          <p>
            Need a single-file context pack for LLM prompts? Fetch{" "}
            <a href={hubPath("/llms-full.txt")}>
              <code>/llms-full.txt</code>
            </a>{" "}
            or{" "}
            <a href={hubPath("/llms.txt")}>
              <code>/llms.txt</code>
            </a>{" "}
            directly, or download raw snapshots from the{" "}
            <Link href="/data">Data hub</Link>.
          </p>
          <div className="actions" style={{ marginTop: "1rem" }}>
            <Link className="button" href="/search?category=mcp">
              Search all MCP repos →
            </Link>
            <a className="button secondary" href={hubPath("/llms-full.txt")}>
              Open /llms-full.txt
            </a>
          </div>
        </div>
        <div className="panel">
          <div className="section-kicker">QUICK SETUP (MCP CLIENT CONFIG)</div>
          <pre
            style={{
              overflowX: "auto",
              padding: "0.85rem",
              borderRadius: "8px",
              fontSize: "0.85rem",
              lineHeight: 1.5,
            }}
          >
            <code>{`# 1. Clone and install dependencies
git clone https://github.com/SamoTech/RepoSource-Registry.git
cd RepoSource-Registry && npm install

# 2. Run the local stdio MCP server
npm run mcp
# (executes: node tools/mcp/server.mjs)

# 3. Or register in your MCP client config:
${mcpConfigSnippet}`}</code>
          </pre>
        </div>
      </section>

      <RepoSection
        id="mcp-repos"
        kicker="MODEL CONTEXT PROTOCOL"
        title="Top Open-Source MCP Repositories"
        categorySlug="mcp"
        totalCount={mcpData.repository_count}
        repos={topMcp}
      />

      <RepoSection
        id="ai-agents-repos"
        kicker="AUTONOMOUS & AGENTIC FRAMEWORKS"
        title="Top Open-Source AI Agent Repositories"
        categorySlug="ai-agents"
        totalCount={aiAgentsData.repository_count}
        repos={topAgents}
      />

      <section className="section callout">
        <div>
          <div className="section-kicker">MACHINE-READABLE ACCESS</div>
          <h2>Build agent workflows on open repository data.</h2>
          <p>
            Use the static JSON API, download category snapshots (
            <code>data/categories/mcp.json</code> &amp;{" "}
            <code>data/categories/ai-agents.json</code>), or feed{" "}
            <code>/llms-full.txt</code> into your coding agent.
          </p>
        </div>
        <div className="actions">
          <Link href="/data" className="button">
            Open data hub →
          </Link>
          <a href={hubPath("/llms-full.txt")} className="button secondary">
            /llms-full.txt
          </a>
        </div>
      </section>

      <p className="disclaimer">
        Snapshot generated {stats.generated_at}. GitHub remains the primary
        source for live stars, licenses, and repository status.
      </p>
    </article>
  );
}
