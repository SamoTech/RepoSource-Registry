import test from "node:test";
import assert from "node:assert/strict";
import { hubPath } from "../lib/hub-path.mjs";

const mount = "/tools/repo-registry";
for (const page of ["/search", "/compare", "/data"]) {
  test("Resolve static files from " + page, () => {
    for (const path of ["/data/search-index.json", "/api/v1/repositories", "/api/v1/daily"]) {
      assert.equal(hubPath(path, mount + page), mount + path);
      assert.equal(hubPath(path, page), path);
      assert.equal(hubPath(mount + path, mount + page), mount + path);
      assert.equal(hubPath(path, mount + "-other"), path);
    }
  });
}

test("Default SSR basePath matches /tools/repo-registry mount", () => {
  assert.equal(hubPath("/llms.txt"), mount + "/llms.txt");
  assert.equal(hubPath("/search"), mount + "/search");
  assert.equal(hubPath(mount + "/llms.txt"), mount + "/llms.txt");
  assert.equal(hubPath("https://example.com/a"), "https://example.com/a");
});
