export const SLA_RULES = {
  Critical: { respondHours: 4,  resolveHours: 24  },
  High:     { respondHours: 24, resolveHours: 72  },
  Medium:   { respondHours: 48, resolveHours: 120 },
  Low:      { respondHours: 72, resolveHours: 240 },
};
export const AGING_BUCKETS = [
  { label: '0–24 h',   maxHours: 24 },
  { label: '1–3 d',    maxHours: 72 },
  { label: '3–7 d',    maxHours: 168 },
  { label: '7–30 d',   maxHours: 720 },
  { label: '> 30 d',   maxHours: Infinity },
];
export function evaluateSLA(task) {
  const rule = SLA_RULES[task.severity] || SLA_RULES.Medium;
  const now = Date.now();
  const created = new Date(task.createdAt).getTime();
  const resolved = task.resolvedAt ? new Date(task.resolvedAt).getTime() : now;
  const elapsedH = (resolved - created) / 3.6e6;
  const slaDeadline = created + rule.resolveHours * 3.6e6;
  const breached = resolved > slaDeadline;
  const ageHours = task.resolvedAt ? 0 : elapsedH;
  const bucket = task.resolvedAt ? null : AGING_BUCKETS.find(b => ageHours <= b.maxHours)?.label || '> 30 d';
  return { ...task, elapsedHours: Math.round(elapsedH), slaHours: rule.resolveHours, breached, ageHours: Math.round(ageHours), agingBucket: bucket, slaPct: Math.min(100, Math.round((elapsedH / rule.resolveHours) * 100)) };
}
export function slaSummary(tasks) {
  if (!tasks?.length) return { total: 0, breached: 0, compliant: 0, compliancePct: null, avgResolveH: null, byBucket: [], evaluated: [] };
  const evaluated = tasks.map(evaluateSLA);
  const total = evaluated.length;
  const breached = evaluated.filter(t => t.breached).length;
  const compliant = total - breached;
  const compliancePct = total ? Math.round((compliant / total) * 100) : null;
  const avgResolveH = total ? Math.round(evaluated.reduce((s, t) => s + t.elapsedHours, 0) / total) : null;
  const byBucket = AGING_BUCKETS.map(b => ({ bucket: b.label, count: evaluated.filter(t => t.agingBucket === b.label).length }));
  return { total, breached, compliant, compliancePct, avgResolveH, byBucket, evaluated };
}
