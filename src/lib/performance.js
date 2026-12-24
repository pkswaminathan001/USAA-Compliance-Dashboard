export const RAG_THRESHOLDS = { green: 90, amber: 70 };
export function rag(score) {
  if (score >= RAG_THRESHOLDS.green) return 'green';
  if (score >= RAG_THRESHOLDS.amber) return 'amber';
  return 'red';
}
export const WEIGHTS = { slaCompliance: 0.40, taskCompletion: 0.25, riskMitigation: 0.20, qualityScore: 0.15 };
export function compositeScore(m) {
  return Math.round(m.slaCompliance * WEIGHTS.slaCompliance + m.taskCompletion * WEIGHTS.taskCompletion + m.riskMitigation * WEIGHTS.riskMitigation + m.qualityScore * WEIGHTS.qualityScore);
}
export function computeIndividualMetrics(tasks, employee) {
  const mine = tasks.filter(t => t.employee === employee);
  const total = mine.length;
  if (!total) return { employee, total: 0, slaCompliance: 0, taskCompletion: 0, riskMitigation: 0, qualityScore: 0, team: '—', avgResolveHours: 0 };
  const closed = mine.filter(t => t.status === 'Closed').length;
  const slaOk = mine.filter(t => !t.breached).length;
  const reopened = mine.filter(t => t.reopened === 'Yes').length;
  return {
    employee, team: mine[0]?.team || '—', total, closed,
    slaCompliance: Math.round((slaOk / total) * 100),
    taskCompletion: Math.round((closed / total) * 100),
    riskMitigation: Math.round((slaOk / total) * 100),
    qualityScore: Math.max(0, 100 - reopened * 10),
    avgResolveHours: Math.round(mine.reduce((s, t) => s + (t.elapsedHours || 0), 0) / total),
  };
}
export function computeTeamMetrics(tasks, team) {
  const mine = tasks.filter(t => t.team === team);
  const individuals = [...new Set(mine.map(t => t.employee))].map(e => computeIndividualMetrics(tasks, e));
  const total = mine.length;
  const slaOk = mine.filter(t => !t.breached).length;
  const closed = mine.filter(t => t.status === 'Closed').length;
  return {
    team, headcount: individuals.length, total,
    slaCompliance: total ? Math.round((slaOk / total) * 100) : 0,
    taskCompletion: total ? Math.round((closed / total) * 100) : 0,
    avgScore: individuals.length ? Math.round(individuals.reduce((s, i) => s + compositeScore(i), 0) / individuals.length) : 0,
    individuals,
  };
}
export function compareIndividualToTeam(ind, team) {
  return {
    employee: ind.employee, team: ind.team,
    individualScore: compositeScore(ind), teamAvgScore: team.avgScore,
    scoreGap: compositeScore(ind) - team.avgScore,
    slaCompliance: ind.slaCompliance, teamSla: team.slaCompliance,
    slaGap: ind.slaCompliance - team.slaCompliance,
    rag: rag(compositeScore(ind)),
  };
}
export function allIndividualComparisons(tasks) {
  const teams = [...new Set(tasks.map(t => t.team).filter(Boolean))];
  const out = [];
  for (const team of teams) {
    const tm = computeTeamMetrics(tasks, team);
    for (const ind of tm.individuals) out.push(compareIndividualToTeam(ind, tm));
  }
  return out.sort((a, b) => b.individualScore - a.individualScore);
}
