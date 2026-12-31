"use client";
import { useEffect, useMemo, useState } from "react";
import { hubPath } from "../../lib/hub-path.mjs";
import Link from "next/link";

function repoPath(r) {
  return `/repo/${encodeURIComponent(r.o)}/${encodeURIComponent(r.r)}`;
}

function readPair() {
  if (typeof window === "undefined") return ["", ""];
  const sp = new URLSearchParams(window.location.search);
  return [
    (sp.get("a") || "").trim().slice(0, 160),
    (sp.get("b") || "").trim().slice(0, 160),
  ];
}

export default function CompareClient({ generatedAt, previousAt }) {
  const [names, setNames] = useState(["", ""]);
  const [byName, setByName] = useState(null);
  const [loading, setLoading] = useState(false);

  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const onPop = () => setNames(readPair());
    onPop();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (byName || (!names[0] && !names[1])) {
      setLoading(false);
      setFailed(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetch(hubPath("/data/search-index.json"))
      .then(async (r) => {
        if (!r.ok) throw Error("Index unavailable");
        const data = await r.json();
        if (!Array.isArray(data?.records) || !data.records.length) throw Error("Invalid index");
        return data;
      })
      .then((d) => {
        if (!alive) return;
        const map = new Map();
        for (const rec of d.records || []) map.set(rec.n.toLowerCase(), rec);
        setByName(map);
        setLoading(false);
      })
      .catch(() => { if (alive) { setFailed(true); setLoading(false); } });
    return () => { alive = false; };
  }, [byName, names, attempt]);

  const rows = useMemo(() => {
    if (!byName) return [null, null];
    return names.map((n) => (n ? byName.get(n.toLowerCase()) || null : null));
  }, [byName, names]);

  const onSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const a = String(fd.get("a") || "").trim().slice(0, 160);
    const b = String(fd.get("b") || "").trim().slice(0, 160);
    setNames([a, b]);
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams();
      if (a) sp.set("a", a);
      if (b) sp.set("b", b);
      window.history.pushState({}, "", `${window.location.pathname}?${sp.toString()}`);
    }
  };

  return (
    <div className="shell page">
      <div className="section-kicker">COMPARE / {generatedAt.slice(0, 10)}</div>
      <h1>Side by side</h1>
      <p>Enter two full GitHub names, or pick a second project in discovery.</p>
      <form key={JSON.stringify(names)} className="filters pair" onSubmit={onSubmit}>
        <input required name="a" defaultValue={names[0]} maxLength={160} placeholder="owner/repository" aria-label="Repository 1" />
        <input required name="b" defaultValue={names[1]} maxLength={160} placeholder="owner/repository" aria-label="Repository 2" />
        <button type="submit">Compare</button>
      </form>
      {failed && <p role="alert">Could not load the search index. <button type="button" onClick={() => retry((n) => n + 1)}>Try again</button></p>}
      <Link className="back" href={rows[0] ? "/search?with=" + encodeURIComponent(rows[0].n) : "/search"}>
        ← Choose in discovery
      </Link>
      {loading && <p>Loading snapshot index…</p>}
      {byName && names.map((n, i) => (n && !rows[i] ? <p key={i}>{n} is missing from this snapshot.</p> : null))}
      {rows.every(Boolean) && (
        <table className="comparison">
          <thead>
            <tr>
              <th>Metric</th>
              {rows.map((r, i) => (
                <th key={i}><Link href={repoPath(r)}>{r.n}</Link></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["s", "Stars"],
              ["sd", "Star change"],
              ["f", "Forks"],
              ["l", "Language"],
              ["lic", "License"],
              ["p", "Last push"],
              ["a", "Activity"],
              ["ar", "Archived"],
              ["c", "Categories"],
            ].map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {rows.map((r, i) => (
                  <td key={i}>
                    {key === "ar"
                      ? r.ar ? "Yes" : "No"
                      : key === "c"
                        ? (r.c.length ? r.c.join(", ") : "—")
                        : r[key] !== null && r[key] !== "" && r[key] !== undefined
                          ? (typeof r[key] === "number" ? r[key].toLocaleString("en") : r[key])
                          : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p>
        Star change since {previousAt?.slice(0, 10) || "baseline unavailable"}. A dash indicates unavailable data.
      </p>
    </div>
  );
}
