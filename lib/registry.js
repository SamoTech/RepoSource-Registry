import stats from "../data/statistics.json";
import { registry } from "./discovery.mjs";

export function getStats() {
  return stats;
}
export function getDataset() {
  return { repositories: registry().records };
}
export function findRepository(records, owner, name) {
  const key = [owner, name].join("/").toLowerCase();
  return records === registry().records
    ? registry().byName.get(key)
    : records.find((r) => r.full_name.toLowerCase() === key);
}
export function isSafeGithubUrl(value) {
  try {
    const u = new URL(value);
    return u.origin === "https://github.com" && !u.username && !u.password;
  } catch {
    return false;
  }
}
