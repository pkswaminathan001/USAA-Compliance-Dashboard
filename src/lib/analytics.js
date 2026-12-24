export function pageTrendByYear(aligned) {
  return ['Year 1', 'Year 2', 'Year 3'].map((y, idx) => ({
    year: y,
    exposure: aligned.reduce((s, r) => s + (r[`amountY${idx + 1}`] || 0), 0),
    escalations: aligned.filter(r => r.trend === 'Escalated').length,
  }));
}
