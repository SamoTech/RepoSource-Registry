import test from "node:test";
import assert from "node:assert/strict";
import {
  registry,
  search,
  parseFilters,
  indexRegistry,
} from "../lib/discovery.mjs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const idx = registry();
test("pagination reaches beyond the original cutoff", () => {
  const r = search(idx, { page: 6 });
  assert.equal(r.total, idx.records.length);
  assert.equal(r.results.length, 20);
  assert.ok(
    !search(idx, { limit: 100 }).results.some(
      (x) => x.repository_id === r.results[0].repository_id,
    ),
  );
});
test("missing language and archived records are discoverable", () => {
  assert.equal(
    search(idx, { language: "No declared language" }).total,
    idx.records.filter((r) => !r.primary_language).length,
  );
  assert.equal(
    search(idx, { status: "archived" }).total +
      search(idx, { status: "maintained" }).total,
    idx.records.length,
  );
});
test("activity, category and multi-term search combine", () => {
  const r = search(idx, {
    q: "android kotlin",
    category: "android",
    status: "active",
    sort: "balanced",
  });
  assert.ok(r.total > 0);
  assert.ok(
    r.results.every(
      (x, i) =>
        !x.archived &&
        x.categories.includes("android") &&
        (!i || x.discovery_score <= r.results[i - 1].discovery_score),
    ),
  );
});
test("new records have no inferred gains", () => {
  assert.equal(search(idx, { new: 1, sort: "growth" }).total, 0);
  assert.ok(
    search(idx, { sort: "growth" }).results.every((x) => x.star_delta > 0),
  );
});
test("invalid filter inputs are rejected", () => {
  for (const f of [
    { sort: "constructor" },
    { limit: 101 },
    { page: -1 },
    { q: ["a", "b"] },
    { minStars: "2k" },
  ])
    assert.throws(() => parseFilters(f));
  assert.throws(() =>
    indexRegistry({ repositories: [] }, { delta: [1] }, { categories: {} }),
  );
});
test("MCP client can search through stdio", async () => {
  const client = new Client({ name: "test", version: "1" });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["tools/mcp/server.mjs"],
      }),
    );
    const r = await client.callTool({
      name: "search_repositories",
      arguments: { limit: 1, sort: "growth" },
    });
    assert.equal(
      JSON.parse(r.content[0].text).results[0].full_name,
      search(idx, { sort: "growth" }).results[0].full_name,
    );
  } finally {
    await client.close();
  }
});
