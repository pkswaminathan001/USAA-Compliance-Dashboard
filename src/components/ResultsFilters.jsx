import { useState, useMemo } from "react";

export default function ResultsFilters({ records, aligned, onFiltered }) {
  const [q, setQ] = useState("");
  const [severity, setSeverity] = useState("all");
  const [trend, setTrend] = useState("all");

  const filtered = useMemo(() => {
    let recs = records;
    let al = aligned;
    if (q) {
      const ql = q.toLowerCase();
      recs = recs.filter(r => (r.control + " " + r.summary).toLowerCase().includes(ql));
      al = al.filter(a => a.control.toLowerCase().includes(ql));
    }
    if (severity !== "all") {
      recs = recs.filter(r => r.severity === severity);
    }
    if (trend !== "all") {
      al = al.filter(a => a.trend === trend);
    }
    return { records: recs, aligned: al };
  }, [q, severity, trend, records, aligned]);

  const update = (next) => { onFiltered && onFiltered(next); };

  const onQ = (v) => { setQ(v); update({ ...filtered, q: v }); };
  const onSev = (v) => { setSeverity(v); update({ ...filtered, severity: v }); };
  const onTr = (v) => { setTrend(v); update({ ...filtered, trend: v }); };

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12, padding: 10, background: "#f1f5f9", borderRadius: 8 }}>
      <input
        placeholder="Filter by control / summary…"
        value={q} onChange={e => onQ(e.target.value)}
        style={{ flex: "2 1 220px", padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}
      />
      <select value={severity} onChange={e => onSev(e.target.value)} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
        <option value="all">All severities</option>
        <option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Unknown</option>
      </select>
      <select value={trend} onChange={e => onTr(e.target.value)} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
        <option value="all">All trends</option>
        <option>Escalated</option><option>Improved</option><option>Resolved</option><option>Consistent</option>
      </select>
      <span style={{ fontSize: 12, color: "#64748b", alignSelf: "center" }}>
        {filtered.records.length} records · {filtered.aligned.length} controls
      </span>
    </div>
  );
}
