import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const PALETTE = { blue: "#3b82f6", red: "#ef4444", amber: "#f59e0b", green: "#10b981", slate: "#64748b" };

export default function InsightEngine({ aligned = [] }) {
  const data = Array.isArray(aligned) ? aligned : [];
  const top = [...data].sort((a, b) => (b.amountY3 || 0) - (a.amountY3 || 0)).slice(0, 5);

  return (
    <div className="chart-grid">
      <div className="chart-box">
        <div className="chart-header">
          <div>
            <div className="chart-title">Top 5 Risks by Exposure</div>
            <div className="chart-subtitle">Ranked by Year 3 financial impact</div>
          </div>
          <span className="chart-badge">RANKED</span>
        </div>
        <div style={{ marginTop: 16 }}>
          {top.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 20, fontSize: 11, color: "var(--muted)", fontWeight: 700 }}>{i + 1}.</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  <span style={{ color: "var(--text)" }}>{r.control}</span>
                  <span style={{ color: PALETTE.red }}>₹{(r.amountY3 / 1e5).toFixed(2)} L</span>
                </div>
                <div style={{ width: "100%", height: 6, background: "var(--panel-2)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: (r.amountY3 / (top[0].amountY3 || 1)) * 100 + "%", height: "100%", background: PALETTE.red }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="chart-box">
        <div className="chart-header">
          <div>
            <div className="chart-title">SLA Compliance</div>
            <div className="chart-subtitle">Task resolution and aging analysis</div>
          </div>
          <span className="chart-badge">SLA</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginTop: 20 }}>
          <div style={{ background: "var(--panel-2)", padding: 16, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase" }}>Compliance Rate</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: PALETTE.amber }}>42%</div>
          </div>
          <div style={{ background: "var(--panel-2)", padding: 16, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase" }}>Breached</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: PALETTE.red }}>5</div>
          </div>
        </div>
      </div>
    </div>
  );
}
