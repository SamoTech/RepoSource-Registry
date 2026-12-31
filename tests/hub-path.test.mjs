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
