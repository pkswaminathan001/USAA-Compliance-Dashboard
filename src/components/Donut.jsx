const PALETTE = {
  Critical: "#ef4444", High: "#f97316", Medium: "#eab308", Low: "#22c55e", Unknown: "#94a3b8",
  Escalated: "#ef4444", Improved: "#22c55e", Resolved: "#06b6d4", Consistent: "#64748b",
};

export default function Donut({ title, data, size = 140 }) {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) {
    return (
      <div style={{ textAlign: "center", padding: 12 }}>
        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 12, opacity: 0.5 }}>No data</div>
      </div>
    );
  }
  const r = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 12, color: "#334155", marginBottom: 6, fontWeight: 600 }}>
        {title}
      </div>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e2e8f0" strokeWidth="16" />
        {entries.map(([k, v]) => {
          const frac = v / total;
          const dash = frac * circ;
          const el = (
            <circle
              key={k}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={PALETTE[k] || "#94a3b8"}
              strokeWidth="16"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          );
          offset += dash;
          return el;
        })}
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#0f172a"
        >
          {total}
        </text>
      </svg>
      <div style={{ fontSize: 11, lineHeight: 1.5, marginTop: 4, textAlign: "left", display: "inline-block" }}>
        {entries.map(([k, v]) => (
          <div key={k}>
            <span style={{ display: "inline-block", width: 8, height: 8, background: PALETTE[k] || "#94a3b8", marginRight: 6, borderRadius: 2 }} />
            {k}: {v}
          </div>
        ))}
      </div>
    </div>
  );
}
