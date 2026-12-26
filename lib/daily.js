import data from "../data/daily.json";
export const { generated_at: updated, items } = data;
export const day = updated.slice(0, 10);
export const bands = [
  [100, 500, "100–499"],
  [500, 1000, "500–999"],
  [1000, 2000, "1,000–1,999"],
  [2000, Infinity, "2,000+"],
].map(([min, max, label]) => ({
  min,
  label,
  rows: items.filter((r) => r.stars >= min && r.stars < max),
}));
export const stamp = updated.slice(0, 16).replace("T", " ") + " UTC";
export const origin = "https://repo-source-registry.vercel.app";
export const source =
  "https://github.com/SamoTech/RepoSource-Registry/actions/workflows/scout.yml";
export const summary = `The ${day} edition features ${items.length} public GitHub repositories with at least 100 stars and a push in the past 24 hours. Projects shown in the previous seven UTC days are excluded.`;
