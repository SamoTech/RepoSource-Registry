"use client";
import { useState } from "react";
export default function Filter({ count }) {
  const [q, set] = useState(""),
    [total, update] = useState(count);
  function apply(value) {
    set(value);
    let shown = 0;
    const terms = value.toLowerCase().trim().split(/\s+/);
    for (const row of document.querySelectorAll(".daily-list li")) {
      const text = row.textContent.toLowerCase();
      row.hidden = !terms.every((t) => text.includes(t));
      if (!row.hidden) shown++;
    }
    for (const group of document.querySelectorAll(".daily section[id]")) {
      const n = group.querySelectorAll("li:not([hidden])").length;
      const chip = document.querySelector(
        '.daily a[href="#' + group.id + '"] b',
      );
      if (chip) chip.textContent = String(n);
      group.hidden = Boolean(value.trim()) && !n;
    }
    update(shown);
  }
  return (
    <div className="filter-day">
      <input
        type="search"
        value={q}
        onChange={(e) => apply(e.target.value)}
        aria-label="Filter daily discoveries"
        placeholder="Filter by name, language or text"
      />
      <span role="status">
        {total} of {count}
      </span>
      <button onClick={() => apply("")}>Clear</button>
    </div>
  );
}
