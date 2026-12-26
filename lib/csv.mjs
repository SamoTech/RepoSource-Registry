export function csvCell(value) {
  let text = String(value ?? "");
  if (typeof value === "string" && /^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function dailyCSV(rows) {
  const keys = [
    "id",
    "full_name",
    "stars",
    "language",
    "description",
    "pushed_at",
    "html_url",
  ];
  return (
    "\ufeff" +
    [
      keys.join(","),
      ...rows.map((r) =>
        keys
          .map((k) =>
            csvCell(
              k === "html_url" ? "https://github.com/" + r.full_name : r[k],
            ),
          )
          .join(","),
      ),
    ].join("\r\n") +
    "\r\n"
  );
}
