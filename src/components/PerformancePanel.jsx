export default function PerformancePanel({ tasks = [] }) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return (
      <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>Performance — Team & Individual</div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>No tasks available.</div>
      </div>
    );
  }
  const teams = {};
  for (const t of tasks) {
    if (!teams[t.team]) teams[t.team] = { count: 0, reopened: 0, daysSum: 0, daysCount: 0 };
    teams[t.team].count++;
    if (t.reopened === "Yes") teams[t.team].reopened++;
    if (t.daysToResolve != null) { teams[t.team].daysSum += t.daysToResolve; teams[t.team].daysCount++; }
  }
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>Performance — Team & Individual</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Resolution speed and reopen rate per team</div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 10, fontSize: 11, color: "var(--muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>Team</th>
            <th style={{ textAlign: "right", padding: 10, fontSize: 11, color: "var(--muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>Tasks</th>
            <th style={{ textAlign: "right", padding: 10, fontSize: 11, color: "var(--muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>Avg Days</th>
            <th style={{ textAlign: "right", padding: 10, fontSize: 11, color: "var(--muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>Reopened</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(teams).map(([team, s]) => (
            <tr key={team}>
              <td style={{ padding: 10, color: "var(--text)", borderBottom: "1px solid var(--border)" }}>{team}</td>
              <td style={{ padding: 10, color: "var(--text)", borderBottom: "1px solid var(--border)", textAlign: "right" }}>{s.count}</td>
              <td style={{ padding: 10, color: "var(--text)", borderBottom: "1px solid var(--border)", textAlign: "right" }}>{s.daysCount ? (s.daysSum / s.daysCount).toFixed(1) : "—"}</td>
              <td style={{ padding: 10, color: s.reopened ? "var(--danger)" : "var(--text)", borderBottom: "1px solid var(--border)", textAlign: "right" }}>{s.reopened}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
