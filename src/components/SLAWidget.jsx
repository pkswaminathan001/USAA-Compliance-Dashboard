export default function SLAWidget({ tasks = [], derived = null }) {
  const data = derived || {
    rate: 0, breached: 0, open: 0, total: tasks.length
  };
  
  // If no real data, use the passed tasks or show empty
  const display = derived ? {
    rate: derived.rate,
    breached: derived.breached,
    open: derived.total - derived.breached,
    total: derived.total
  } : { rate: 0, breached: 0, open: 0, total: 0 };

  if (display.total === 0 && (!tasks || tasks.length === 0)) {
    return (
      <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>SLA Compliance</div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>No data available. Upload files to calculate.</div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>SLA Compliance</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Derived from uploaded controls and exposures</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Compliance Rate</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: display.rate >= 70 ? "var(--success)" : "var(--warn)" }}>{display.rate}%</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Breached</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: display.breached > 0 ? "var(--danger)" : "var(--success)" }}>{display.breached}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Total Controls</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "var(--text)" }}>{display.open}</div>
        </div>
      </div>
    </div>
  );
}
