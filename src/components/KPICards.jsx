import { fmtINR } from "../lib/aggregates";

const card = {
  flex: "1 1 180px",
  background: "var(--panel)",
  color: "var(--text)",
  padding: "16px 18px",
  borderRadius: 10,
  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
};

const label = { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", opacity: 0.7, marginBottom: 6 };
const value = { fontSize: 26, fontWeight: 700, lineHeight: 1.1 };
const sub   = { fontSize: 12, opacity: 0.75, marginTop: 4 };

export default function KPICards({ agg }) {
  if (!agg) return null;
  const { controlCount, recordCount, totalPeak, trend, top3 } = agg;
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
      <div style={card}>
        <div style={label}>Controls Tracked</div>
        <div style={value}>{controlCount}</div>
        <div style={sub}>{recordCount} records extracted</div>
      </div>
      <div style={card}>
        <div style={label}>Total Peak Exposure</div>
        <div style={value}>{fmtINR(totalPeak)}</div>
        <div style={sub}>sum of max(year) per control</div>
      </div>
      <div style={card}>
        <div style={label}>Escalated</div>
        <div style={{ ...value, color: "#f87171" }}>{trend.Escalated}</div>
        <div style={sub}>growing year over year</div>
      </div>
      <div style={card}>
        <div style={label}>Resolved / Improved</div>
        <div style={{ ...value, color: "#4ade80" }}>
          {trend.Resolved + trend.Improved}
        </div>
        <div style={sub}>{trend.Consistent} consistent · {trend.Resolved} resolved</div>
      </div>
      {top3.length > 0 && (
        <div style={{ ...card, flex: "2 1 320px" }}>
          <div style={label}>Top Exposure</div>
          <div style={{ fontSize: 13, lineHeight: 1.5 }}>
            {top3.map(t => (
              <div key={t.control}>
                <b>{t.control}</b> — {fmtINR(t.peak)}{" "}
                <span style={{ opacity: 0.6 }}>({t.trend})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
