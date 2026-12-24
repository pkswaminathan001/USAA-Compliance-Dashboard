export default function ChartBuilder({ aligned = [] }) {
  const data = Array.isArray(aligned) ? aligned : [];
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 16 }}>ChartBuilder</div>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>{data.length} records loaded.</div>
    </div>
  );
}
