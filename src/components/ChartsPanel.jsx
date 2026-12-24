import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";

const PALETTE = { blue: "#3b82f6", red: "#ef4444", amber: "#f59e0b", green: "#10b981", violet: "#8b5cf6", cyan: "#0ea5e9", slate: "#64748b" };

const inr = n => {
  if (n >= 1e7) return "₹" + (n / 1e7).toFixed(2) + " Cr";
  if (n >= 1e5) return "₹" + (n / 1e5).toFixed(2) + " L";
  if (n >= 1e3) return "₹" + (n / 1e3).toFixed(1) + " K";
  return "₹" + n;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" }}>
      <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 24, fontSize: 13, color: "var(--text)", padding: "2px 0" }}>
          <span style={{ color: "var(--muted)", fontWeight: 500 }}>{p.name || p.dataKey}</span>
          <span style={{ fontWeight: 700 }}>{p.name && (p.name.includes("Year") || p.name.includes("xposure") || p.name.includes("mount") || p.name === "value" || p.name === "amount") ? inr(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function ChartsPanel({ aligned = [], activeCharts = ["trend", "severity"] }) {
  const data = Array.isArray(aligned) ? aligned : [];

  const totalY1 = data.reduce((s, r) => s + (r.amountY1 || 0), 0);
  const totalY2 = data.reduce((s, r) => s + (r.amountY2 || 0), 0);
  const totalY3 = data.reduce((s, r) => s + (r.amountY3 || 0), 0);

  const trendData = [
    { year: "Year 1", exposure: totalY1 },
    { year: "Year 2", exposure: totalY2 },
    { year: "Year 3", exposure: totalY3 },
  ];

  const severityData = ["Year 1", "Year 2", "Year 3"].map((year, idx) => {
    const y = idx + 1;
    return {
      name: year,
      Critical: data.filter(r => r["severityY" + y] === "Critical").length,
      High: data.filter(r => r["severityY" + y] === "High").length,
      Medium: data.filter(r => r["severityY" + y] === "Medium").length,
      Low: data.filter(r => r["severityY" + y] === "Low").length,
    };
  });

  const trendDist = [
    { name: "Escalated", value: data.filter(r => r.trend === "Escalated").length, fill: PALETTE.red },
    { name: "New in Y3", value: data.filter(r => r.trend === "New in Year 3").length, fill: PALETTE.amber },
    { name: "Resolved", value: data.filter(r => r.trend === "Resolved").length, fill: PALETTE.green },
    { name: "Consistent", value: data.filter(r => r.trend === "Consistent").length, fill: PALETTE.blue },
    { name: "Improved", value: data.filter(r => r.trend === "Improved").length, fill: PALETTE.cyan },
  ].filter(d => d.value > 0);

  const topRisks = [...data]
    .sort((a, b) => Math.max(b.amountY1, b.amountY2, b.amountY3) - Math.max(a.amountY1, a.amountY2, a.amountY3))
    .slice(0, 5)
    .map(r => ({ name: r.control, amount: Math.max(r.amountY1, r.amountY2, r.amountY3) }));

  const controls = [...new Set(data.map(r => r.control))].slice(0, 8);
  const controlsY1 = controls.map(c => ({ control: c, amount: data.filter(r => r.control === c).reduce((s, r) => s + (r.amountY1 || 0), 0) }));
  const controlsY2 = controls.map(c => ({ control: c, amount: data.filter(r => r.control === c).reduce((s, r) => s + (r.amountY2 || 0), 0) }));
  const controlsY3 = controls.map(c => ({ control: c, amount: data.filter(r => r.control === c).reduce((s, r) => s + (r.amountY3 || 0), 0) }));

  const controlGrowth = controls.map((c, i) => ({
    name: c,
    Y1: controlsY1[i].amount,
    Y2: controlsY2[i].amount,
    Y3: controlsY3[i].amount,
  }));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {activeCharts.includes("trend") && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Financial Exposure Trend</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Total ₹ across 3 audit years</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={PALETTE.blue} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={PALETTE.blue} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={inr} tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="exposure" stroke={PALETTE.blue} strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeCharts.includes("severity") && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Severity Distribution by Year</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Critical → Low · Year 1 vs 2 vs 3</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={severityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--panel-2)" }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "var(--text)" }} />
              <Bar dataKey="Critical" stackId="a" fill={PALETTE.red} />
              <Bar dataKey="High" stackId="a" fill={PALETTE.amber} />
              <Bar dataKey="Medium" stackId="a" fill={PALETTE.blue} />
              <Bar dataKey="Low" stackId="a" fill={PALETTE.slate} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeCharts.includes("top") && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Top 5 Risks by Exposure</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Ranked by Year 3 financial impact</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topRisks} layout="vertical" margin={{ left: 20, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tickFormatter={inr} tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "var(--text)", fontSize: 12 }} axisLine={false} tickLine={false} width={100} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--panel-2)" }} />
              <Bar dataKey="amount" fill={PALETTE.red} radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeCharts.includes("distribution") && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Trend Distribution</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>{data.length} records across all trends</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={trendDist} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {trendDist.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeCharts.includes("growth") && (
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Control-wise Growth Across Years</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Watch how each control evolved Y1 → Y2 → Y3</div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={controlGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={inr} tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "var(--text)" }} />
              <Line type="monotone" dataKey="Y1" stroke={PALETTE.blue} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Y2" stroke={PALETTE.amber} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Y3" stroke={PALETTE.red} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
