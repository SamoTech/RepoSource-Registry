import Link from "next/link";
import stats from "../data/statistics.json";
import manifest from "../data/manifest.json";
import { bands, items, updated } from "../lib/daily";
import { hubPath } from "../lib/hub-path.mjs";
import { Countdown } from "./data/controls";
const raw =
  "https://raw.githubusercontent.com/SamoTech/RepoSource-Registry/main/data/repositories.";
export const formatDate = (value) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";
const weekly = [
  ["2k–4,999", "2k+"],
  ["5k–9,999", "5k+"],
  ["10k–49,999", "10k+"],
  ["50k+", "50k+"],
].map(([label, key]) => [label, stats.star_bands[key] || 0]);
export default function Editions() {
  return (
    <div className="editions">
      {[false, true].map((w) => {
        const count = w ? stats.repository_count : items.length;
        const parts = w ? weekly : bands.map((b) => [b.label, b.rows.length]);
        const date = w ? stats.generated_at : updated;
        return (
          <section className={w ? "edition weekly" : "edition"} key={String(w)}>
            <div className="edition-title">
              <h2>{w ? "Weekly index" : "Daily discoveries"}</h2>
              <Link href={w ? "/search" : "/daily"}>Browse →</Link>
            </div>
            <strong>{count.toLocaleString("en-US")}</strong> repositories
            <p>
              {w
                ? "Public repositories with 2,000+ stars, including archived projects."
                : "Pushed in the last 24 hours, with 100+ stars and a seven-day repeat filter."}
            </p>
            <div className="segments" aria-hidden="true">
              {parts.map(([name, n]) => (
                <i key={name} style={{ flex: n }} />
              ))}
            </div>
            <div className="legend">
              {parts.map(([name, n]) => (
                <span key={name}>
                  <i />
                  {name} ★ <b>{n.toLocaleString("en-US")}</b>
                </span>
              ))}
            </div>
            <div className="timing">
              <time dateTime={date}>Collected {formatDate(date)}</time>
              <Countdown weekly={w} published={date} />
            </div>
            <div className="actions">
              {["json", "csv"].map((ext) => (
                <a
                  key={ext}
                  className={"button " + (ext === "csv" ? "secondary" : "")}
                  href={
                    w
                      ? raw + ext
                      : hubPath("/api/v1/daily" + (ext === "csv" ? ".csv" : ""))
                  }
                  download
                >
                  ↓ {ext.toUpperCase()}{" "}
                  {w && (
                    <small>
                      {(
                        manifest.files["data/repositories." + ext].bytes / 1e6
                      ).toFixed(1)}{" "}
                      MB
                    </small>
                  )}
                </a>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
