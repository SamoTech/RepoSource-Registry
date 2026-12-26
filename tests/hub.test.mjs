import test from "node:test";
import assert from "node:assert/strict";
import { nextRun } from "../lib/schedule.mjs";
import { csvCell, dailyCSV } from "../lib/csv.mjs";
test("UTC schedules roll over at the exact minute", () => {
  for (const [now, w, next] of [
    ["2026-12-27T23:59", true, "2026-12-28T02:17"],
    ["2026-12-28T02:17", true, "2027-01-04T02:17"],
    ["2026-12-31T06:43", false, "2027-01-01T06:43"],
  ])
    assert.equal(
      nextRun(Date.parse(now + "Z"), w)
        .toISOString()
        .slice(0, 16),
      next,
    );
});
test("CSV preserves Unicode, escapes quotes and neutralizes spreadsheet formulas", () => {
  assert.equal(csvCell('a,"ب"'), '"a,""ب"""');
  assert.equal(csvCell(" =2+2"), '"\' =2+2"');
  assert.match(
    dailyCSV([{ full_name: "org/project" }]),
    /github.com\/org\/project/,
  );
});
