"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { hubPath } from "../../lib/hub-path.mjs";
import { nextRun } from "../../lib/schedule.mjs";
export function Countdown({ weekly, published }) {
  const [now, set] = useState(null);
  useEffect(() => {
    set(Date.now());
    const timer = setInterval(() => set(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const latestSlot = now && new Date(nextRun(now, false).getTime() - 86400000);
  if (!weekly && latestSlot && published.slice(0, 10) < latestSlot.toISOString().slice(0, 10)) {
    return <span>Daily update pending · Showing the last successful edition</span>;
  }
  const mins = now ? Math.ceil((nextRun(now, weekly) - now) / 60000) : 0;
  return (
    <span>
      Scheduled {weekly ? "Mondays 02:17" : "daily 06:43"} UTC
      {now && (
        <b>
          {" "}
          · in {mins >= 1440 ? Math.floor(mins / 1440) + "d " : ""}
          {Math.floor(mins / 60) % 24}h {mins % 60}m
        </b>
      )}
    </span>
  );
}
const presets = [
  ["Weekly snapshot (first 20)", "/api/v1/repositories"],
  ["Daily discoveries", "/api/v1/daily"],
];
export function Console() {
  const [id, select] = useState(0),
    [output, show] = useState(""),
    [busy, loading] = useState(false),
    [label, copy] = useState("Copy URL");
  const path = presets[id][1];
  async function run() {
    loading(true);
    try {
      const response = await fetch(hubPath(path));
      if (!response.ok) throw Error();
      const data = await response.json();
      show(
        JSON.stringify(
          {
            generated_at: data.generated_at,
            total: data.total,
            preview: data.results
              .slice(0, 3)
              .map(({ full_name, stars, html_url }) => ({
                full_name,
                stars,
                html_url,
              })),
          },
          null,
          2,
        ),
      );
    } catch {
      show("Request failed. Try again or open the JSON directly.");
    } finally {
      loading(false);
    }
  }
  return (
    <section className="terminal">
      <div className="section-kicker">Developer tools</div>
      <h2>Try the API</h2>
      <div className="actions">
        <select
          aria-label="Example request"
          disabled={busy}
          value={id}
          onChange={(e) => {
            select(+e.target.value);
            show("");
            copy("Copy URL");
          }}
        >
          {presets.map(([name], i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <button className="button" onClick={run} disabled={busy}>
          {busy ? "Loading…" : "Run request →"}
        </button>
        <button
          className="button secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin + hubPath(path));
              copy("Copied");
            } catch {
              copy("Select the URL below");
            }
          }}
        >
          {label}
        </button>
      </div>
      <p>
        <b>GET </b>
        <a href={hubPath(path)}>{path}</a>
      </p>
      <small>
        Preview up to three records. These static files ignore query parameters.{" "}
        <Link href="/search">Filter the full snapshot</Link> or{" "}
        <a href={hubPath("/data/search-index.json")}>download its search index</a>.
      </small>
      <div aria-live="polite">{output && <pre>{output}</pre>}</div>
    </section>
  );
}
