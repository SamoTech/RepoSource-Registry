import { readFileSync } from "node:fs";
import { join } from "node:path";

let snapshot;
export function indexRegistry(dataset, momentum, config) {
  const byTopic = new Map();
  for (const [category, terms] of Object.entries(config.categories)) {
    for (const term of terms) {
      if (!byTopic.has(term)) byTopic.set(term, []);
      byTopic.get(term).push(category);
    }
  }
  if (
    momentum.generated_at !== dataset.generated_at ||
    momentum.delta.length !== dataset.repositories.length
  )
    throw new Error("Snapshot mismatch");
  const byName = new Map();
  const categories = new Map();
  const languages = new Set();
  const records = dataset.repositories.map((r, i) => {
    languages.add(r.primary_language || "No declared language");
    const groups = [
      ...new Set(r.topics.flatMap((t) => byTopic.get(t) || [])),
    ].sort();
    for (const group of groups)
      categories.set(group, (categories.get(group) || 0) + 1);
    const isNew = momentum.delta[i] === null && Boolean(momentum.previous_at);
    const row = {
      ...r,
      categories: groups,
      newly_indexed: isNew,
      star_delta: momentum.delta[i],
    };
    byName.set(row.full_name.toLowerCase(), row);
    return row;
  });
  return {
    records,
    byName,
    languages,
    categories,
    generated_at: dataset.generated_at,
    previous_at: momentum.previous_at,
  };
}

export function registry() {
  if (!snapshot) {
    snapshot = indexRegistry(
      JSON.parse(
        readFileSync(join(process.cwd(), "data/repositories.json"), "utf8"),
      ),
      JSON.parse(
        readFileSync(join(process.cwd(), "data/momentum.json"), "utf8"),
      ),
      JSON.parse(readFileSync(join(process.cwd(), "config.json"), "utf8")),
    );
  }
  return snapshot;
}

export const sorts = [
  "stars",
  "stars-asc",
  "name",
  "recent",
  "forks",
  "growth",
  "balanced",
];
export const statuses = [
  "all",
  "maintained",
  "active",
  "inactive",
  "archived",
  "unknown",
];
export const fields = [
  "q",
  "language",
  "category",
  "topic",
  "minStars",
  "license",
  "status",
  "sort",
  "page",
  "limit",
  "new",
];
export function parseFilters(input) {
  const f = {};
  for (const key of fields) {
    const v = input[key] ?? "";
    if (!["string", "number"].includes(typeof v) || String(v).length > 160)
      throw new Error("Invalid " + key);
    f[key] = String(v).trim();
  }
  f.sort ||= "stars";
  f.status ||= "all";
  if (
    !sorts.includes(f.sort) ||
    !statuses.includes(f.status) ||
    !["", "1"].includes(f.new)
  )
    throw new Error("Unknown filter value");
  for (const [key, defaultValue, min, max] of [
    ["page", 1, 1, 1000000],
    ["limit", 20, 1, 100],
    ["minStars", 0, 0, 100000000],
  ]) {
    const v = f[key] || String(defaultValue);
    if (!/^\d+$/.test(v) || +v < min || +v > max)
      throw new Error("Invalid " + key);
    f[key] = +v;
  }
  return f;
}

export function score(r, time) {
  const age = r.pushed_at
    ? Math.max(0, (time - Date.parse(r.pushed_at)) / 86400000)
    : Infinity;
  return Math.round(
    50 * Math.min(1, Math.log10(1 + r.stars) / 6) +
      20 * Math.min(1, Math.log10(1 + r.forks) / 5) +
      (r.archived ? 0 : 30 * Math.max(0, 1 - age / 365)),
  );
}

export function search(index, input) {
  const f = parseFilters(input);
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const eq = (a, b) => !b || a.toLowerCase() === b.toLowerCase();
  const rows = [];
  for (const r of index.records) {
    if (
      r.stars < f.minStars ||
      (f.language &&
        (index.languages.has(f.language)
          ? (r.primary_language || "No declared language") !== f.language
          : !eq(r.primary_language || "No declared language", f.language))) ||
      !eq(r.license || "Unknown", f.license) ||
      (f.new && !r.newly_indexed) ||
      (f.category && !r.categories.includes(f.category.toLowerCase())) ||
      (f.topic && !r.topics.includes(f.topic.toLowerCase()))
    )
      continue;
    if (
      f.status !== "all" &&
      (r.archived
        ? f.status !== "archived"
        : !["maintained", r.activity_status].includes(f.status))
    )
      continue;
    if (f.sort === "growth" && !(r.star_delta > 0)) continue;
    if (terms.length) {
      const text = [
        r.full_name,
        r.description,
        r.primary_language,
        ...r.topics,
        ...r.categories,
      ]
        .join(" ")
        .toLowerCase();
      if (!terms.every((t) => text.includes(t))) continue;
    }
    rows.push(r);
  }
  const time = Date.parse(index.generated_at);
  const ranking =
    f.sort === "balanced"
      ? new Map(rows.map((r) => [r, score(r, time)]))
      : null;
  const compare = {
    name: () => 0,
    stars: (a, b) => b.stars - a.stars,
    "stars-asc": (a, b) => a.stars - b.stars,
    recent: (a, b) => (b.pushed_at || "").localeCompare(a.pushed_at || ""),
    forks: (a, b) => b.forks - a.forks,
    growth: (a, b) => b.star_delta - a.star_delta,
    balanced: (a, b) => ranking.get(b) - ranking.get(a),
  }[f.sort];
  rows.sort(
    (a, b) => compare(a, b) || a.full_name.localeCompare(b.full_name, "en"),
  );
  const offset = (f.page - 1) * f.limit;
  return {
    generated_at: index.generated_at,
    previous_at: index.previous_at,
    total: rows.length,
    page: f.page,
    limit: f.limit,
    results: rows
      .slice(offset, offset + f.limit)
      .map((r) => ({ ...r, discovery_score: score(r, time) })),
  };
}
