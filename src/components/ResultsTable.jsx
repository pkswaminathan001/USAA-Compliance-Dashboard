import { useState, useMemo } from "react";

function _rowAmounts(r) {
  if (r.amountY1 != null || r.amountY3 != null) {
    return { y1: r.amountY1 || 0, y2: r.amountY2 || 0, y3: r.amountY3 || 0 };
  }
  if (r.amounts && typeof r.amounts === "object") {
    const keys = Object.keys(r.amounts).sort();
    return { y1: r.amounts[keys[0]] || 0, y2: r.amounts[keys[1]] || 0, y3: r.amounts[keys[2]] || 0 };
  }
  if (Array.isArray(r.records)) {
    const byYear = {};
    for (const rec of r.records) {
      const y = rec.year || "Unknown";
      byYear[y] = (byYear[y] || 0) + (rec.amount || 0);
    }
    const keys = Object.keys(byYear).sort();
    return { y1: byYear[keys[0]] || 0, y2: byYear[keys[1]] || 0, y3: byYear[keys[2]] || 0 };
  }
  return { y1: 0, y2: 0, y3: 0 };
}


export default function ResultsTable({ aligned = [], onRowClick, onDismiss }) {
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState(null);

  const filtered = useMemo(() => {
    if (!search) return aligned;
    const q = search.toLowerCase();
    return aligned.filter(r => r.control?.toLowerCase().includes(q) || r.topic?.toLowerCase().includes(q));
  }, [aligned, search]);

  const badgeColor = (trend) => {
    switch(trend) {
      case "Escalated": return { bg: "rgba(239,68,68,0.15)", color: "var(--danger)", border: "var(--danger)" };
      case "New in Year 3": return { bg: "rgba(245,158,11,0.15)", color: "var(--warn)", border: "var(--warn)" };
      case "Resolved": return { bg: "rgba(16,185,129,0.15)", color: "var(--success)", border: "var(--success)" };
      case "Improved": return { bg: "rgba(14,165,233,0.15)", color: "#0ea5e9", border: "#0ea5e9" };
      default: return { bg: "rgba(148,163,184,0.15)", color: "var(--muted)", border: "var(--muted)" };
    }
  };

  const confidenceColor = (c) => {
    if (c === "High") return "var(--success)";
    if (c === "Medium") return "var(--warn)";
    return "var(--danger)";
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 12, padding: "16px 0", alignItems: "center" }}>
        <input placeholder="Search control or finding…" value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, padding: "8px 12px", borderRadius: 6, border: "1px solid var(--border)", background: "var(--panel-2)", color: "var(--text)", fontSize: 13 }} />
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{filtered.length} / {aligned.length} rows</div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            {["Control Area", "Finding", "Y1 Page", "Y2 Page", "Y3 Page", "Y1 ₹", "Y2 ₹", "Y3 ₹", "YoY %", "Status", "Confidence", ""].map(h => (
              <th key={h} style={{ textAlign: h === "YoY %" || h.includes("₹") ? "right" : "left", padding: "10px 8px", fontSize: 10, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "1px solid var(--border)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filtered.map((r, i) => {
            const b = badgeColor(r.trend);
            const _amt = _rowAmounts(r);
            const yoy = _amt.y1 > 0 ? ((_amt.y3 - _amt.y1) / _amt.y1) * 100 : null;
            const isResolved = (_amt.y1 > 0 || _amt.y2 > 0) && _amt.y3 === 0;
            const yoyColor = yoy === null ? "var(--muted)" : yoy > 0 ? "var(--danger)" : yoy < 0 ? "var(--success)" : "var(--text)";
            return (
              <tr key={i} style={{ cursor: "pointer", background: hovered === i ? "var(--panel-2)" : "transparent" }} onClick={() => onRowClick?.(r)} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--text)", fontWeight: 600 }}>{r.control}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--muted)" }}>{r.topic}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--muted)", textAlign: "center" }}>{r.pageY1 || "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--muted)", textAlign: "center" }}>{r.pageY2 || "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--muted)", textAlign: "center" }}>{r.pageY3 || "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--text)", textAlign: "right" }}>{_amt.y1 > 0 ? "₹" + _amt.y1.toLocaleString("en-IN") : "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--text)", textAlign: "right" }}>{_amt.y2 > 0 ? "₹" + _amt.y2.toLocaleString("en-IN") : "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", color: "var(--text)", textAlign: "right" }}>{_amt.y3 > 0 ? "₹" + _amt.y3.toLocaleString("en-IN") : "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", textAlign: "right", fontWeight: 700, color: yoyColor }}>{isResolved ? <span style={{ color: "var(--success)" }}>Resolved ✓</span> : yoy !== null ? (yoy > 0 ? "+" : "") + yoy.toFixed(0) + "%" : "—"}</td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ background: b.bg, color: b.color, border: "1px solid " + b.border, padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{r.trend}</span>
                </td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)" }}>
                  <span title={"Confidence: " + (r.confidence || "Unknown")} style={{ color: confidenceColor(r.confidence), fontSize: 11, fontWeight: 700 }}>● {r.confidence || "Unknown"}</span>
                </td>
                <td style={{ padding: "12px 8px", borderBottom: "1px solid var(--border)", textAlign: "right" }}>
                  {onDismiss && (
                    <button onClick={(e) => { e.stopPropagation(); onDismiss(r.control); }} style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--muted)", padding: "3px 8px", borderRadius: 4, fontSize: 10, cursor: "pointer" }} title="Dismiss as false positive">✕</button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {filtered.length === 0 && (
        <div style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
          No records match your filter or search.
        </div>
      )}
    </div>
  );
}
