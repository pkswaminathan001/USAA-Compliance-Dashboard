export default function DrillDownModal({ record, onClose }) {
  if (!record) return null;

  const openPDF = (source) => {
    if (!source?.file || !source?.page) return;
    const fileUrl = `file://${source.file}`;
    window.open(`${fileUrl}#page=${source.page}`, "_blank");
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 24, maxWidth: 780, width: "92%", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text)" }}>{record.control}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
              Trend: <span style={{ fontWeight: 700, color: record.trend === "Escalated" ? "var(--danger)" : record.trend === "Resolved" ? "var(--success)" : "var(--text)" }}>{record.trend}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "var(--muted)", fontSize: 24, cursor: "pointer" }}>×</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
          {[1, 2, 3].map(n => {
            const amount = record["amountY" + n] || 0;
            const severity = record["severityY" + n] || "None";
            const page = record["pageY" + n] || "—";
            return (
              <div key={n} style={{ background: "var(--panel-2)", border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
                <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, fontWeight: 700 }}>Year {n}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>₹{amount.toLocaleString("en-IN")}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>Severity: <span style={{ color: severity === "Critical" ? "var(--danger)" : severity === "High" ? "var(--warn)" : "var(--text)" }}>{severity}</span></div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>Page: {page}</div>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700, marginBottom: 10 }}>Evidence from Source Files</div>
        {Array.isArray(record.sources) && record.sources.length > 0 ? (
          record.sources.slice(0, 8).map((s, i) => (
            <div key={i} style={{ background: "var(--panel-2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12, marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent)" }}>
                  {s.year} · Page {s.page}
                </div>
                {s.file && (
                  <button onClick={() => openPDF(s)} style={{ background: "var(--accent)", color: "var(--text)", border: "none", padding: "4px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                    Open PDF →
                  </button>
                )}
              </div>
              <div style={{ fontSize: 12, color: "var(--text)", lineHeight: 1.5, fontStyle: "italic" }}>
                "{s.summary || "No excerpt available"}"
              </div>
            </div>
          ))
        ) : (
          <div style={{ fontSize: 13, color: "var(--muted)", padding: 20, textAlign: "center", background: "var(--panel-2)", borderRadius: 8 }}>
            No source excerpts available for this control.
          </div>
        )}
      </div>
    </div>
  );
}
