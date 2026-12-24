export function recordsToCSV(records) {
  const headers = ["year", "page", "file", "control", "severity", "isRisk", "confidence", "amount", "summary"];
  const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const lines = [headers.join(",")];
  for (const r of records) {
    lines.push(headers.map(h => esc(r[h])).join(","));
  }
  return lines.join("\n");
}

export function alignedToCSV(aligned) {
  const yearSet = new Set();
  aligned.forEach(a => Object.keys(a.amounts || {}).forEach(y => yearSet.add(y)));
  const years = [...yearSet].sort();
  const headers = ["control", "trend", "confidence", ...years.flatMap(y => [y + "_amount", y + "_severity"])];
  const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const lines = [headers.join(",")];
  for (const a of aligned) {
    const row = [a.control, a.trend, a.confidence];
    for (const y of years) {
      row.push((a.amounts && a.amounts[y]) || 0);
      row.push((a.severities && a.severities[y]) || "");
    }
    lines.push(row.map(esc).join(","));
  }
  return lines.join("\n");
}

export function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function downloadJSON(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
