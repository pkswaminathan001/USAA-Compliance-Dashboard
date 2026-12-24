// Comparison modes: year-vs-year, control-vs-control, 1-vs-all, individual-vs-individual
import { computeIndividualMetrics, compositeScore, rag } from './performance.js';

const YEAR_INDEX = { 'Year 1': 1, 'Year 2': 2, 'Year 3': 3 };

export function yearVsYear(aligned, yearA, yearB) {
  const idxA = YEAR_INDEX[yearA] || 1;
  const idxB = YEAR_INDEX[yearB] || 3;
  return aligned.map(r => {
    const amountA = r[`amountY${idxA}`] || 0;
    const amountB = r[`amountY${idxB}`] || 0;
    const sevA = r[`severityY${idxA}`];
    const sevB = r[`severityY${idxB}`];
    return {
      control: r.control, topic: r.topic, amountA, amountB,
      change: amountB - amountA,
      pctChange: amountA > 0 ? Math.round(((amountB - amountA) / amountA) * 100) : null,
      severityA: sevA, severityB: sevB,
      trend: amountB > amountA ? 'Worsened' : amountB < amountA ? 'Improved' : 'Unchanged',
    };
  }).filter(r => r.amountA > 0 || r.amountB > 0);
}

export function controlVsControl(aligned, controlA, controlB) {
  const sum = (arr, key) => arr.reduce((s, r) => s + (r[key] || 0), 0);
  const a = aligned.filter(r => r.control === controlA);
  const b = aligned.filter(r => r.control === controlB);
  return {
    controlA, controlB,
    statsA: { y1: sum(a, 'amountY1'), y2: sum(a, 'amountY2'), y3: sum(a, 'amountY3'), count: a.length },
    statsB: { y1: sum(b, 'amountY1'), y2: sum(b, 'amountY2'), y3: sum(b, 'amountY3'), count: b.length },
    delta: {
      y1: sum(b, 'amountY1') - sum(a, 'amountY1'),
      y2: sum(b, 'amountY2') - sum(a, 'amountY2'),
      y3: sum(b, 'amountY3') - sum(a, 'amountY3'),
    },
  };
}

export function oneVsAll(aligned, controlFocus) {
  const sum = (arr, key) => arr.reduce((s, r) => s + (r[key] || 0), 0);
  const focus = aligned.filter(r => r.control === controlFocus);
  const others = aligned.filter(r => r.control !== controlFocus);
  return {
    focus: { name: controlFocus, y1: sum(focus, 'amountY1'), y2: sum(focus, 'amountY2'), y3: sum(focus, 'amountY3'), count: focus.length },
    others: { name: 'All Others', y1: sum(others, 'amountY1'), y2: sum(others, 'amountY2'), y3: sum(others, 'amountY3'), count: others.length },
  };
}

export function individualVsIndividual(tasks, employeeA, employeeB) {
  const mA = computeIndividualMetrics(tasks, employeeA);
  const mB = computeIndividualMetrics(tasks, employeeB);
  const sA = compositeScore(mA);
  const sB = compositeScore(mB);
  return {
    employeeA: { ...mA, composite: sA, rag: rag(sA) },
    employeeB: { ...mB, composite: sB, rag: rag(sB) },
    gaps: {
      sla: mA.slaCompliance - mB.slaCompliance,
      completion: mA.taskCompletion - mB.taskCompletion,
      composite: sA - sB,
      avgResolve: (mA.avgResolveHours || 0) - (mB.avgResolveHours || 0),
    },
    winner: sA > sB ? employeeA : sB > sA ? employeeB : 'tie',
  };
}

export function yearVsYearSummary(aligned, yearA, yearB) {
  const idxA = YEAR_INDEX[yearA] || 1;
  const idxB = YEAR_INDEX[yearB] || 3;
  let totalA = 0, totalB = 0, worsened = 0, improved = 0, unchanged = 0;
  for (const r of aligned) {
    const amountA = r[`amountY${idxA}`] || 0;
    const amountB = r[`amountY${idxB}`] || 0;
    totalA += amountA;
    totalB += amountB;
    if (amountB > amountA) worsened++;
    else if (amountB < amountA) improved++;
    else unchanged++;
  }
  return {
    yearA, yearB, totalA, totalB, delta: totalB - totalA,
    pctChange: totalA > 0 ? Math.round(((totalB - totalA) / totalA) * 100) : null,
    counts: { worsened, improved, unchanged, total: aligned.length },
  };
}

// ═══════════════════════════════════════════════════════════════
// Additional analytics helpers (kept for compatibility with AdvancedCharts)
// ═══════════════════════════════════════════════════════════════

export function pareto(items, valueKey = 'amount') {
  const sorted = [...items].sort((a, b) => (b[valueKey] || 0) - (a[valueKey] || 0));
  const total = sorted.reduce((s, x) => s + (x[valueKey] || 0), 0);
  let cum = 0;
  return sorted.map(x => {
    cum += x[valueKey] || 0;
    return { ...x, cumPct: total ? Math.round((cum / total) * 100) : 0 };
  });
}

export function rollingAvg(series, window = 3) {
  return series.map((_, i) => {
    const slice = series.slice(Math.max(0, i - window + 1), i + 1);
    return Math.round(slice.reduce((s, v) => s + v, 0) / slice.length);
  });
}
