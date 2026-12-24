import { evaluateSLA } from './sla.js';

export function parseCSVText(text) {
  const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean);
  if (!headerLine) return [];
  const headers = headerLine.split(',').map(h => h.trim());
  return lines.map(line => {
    const values = line.split(',').map(v => v.trim());
    const row = Object.fromEntries(headers.map((h, i) => [h, values[i] || '']));
    return normalizeTask(row);
  });
}
function normalizeTask(raw) {
  return evaluateSLA({
    employee: raw.employee || raw.owner || '—',
    team: raw.team || raw.department || '—',
    severity: raw.severity || 'Medium',
    status: raw.status || 'Open',
    createdAt: raw.createdAt || new Date().toISOString(),
    resolvedAt: raw.status === 'Closed' ? (raw.resolvedAt || new Date().toISOString()) : null,
    reopened: raw.reopened || 'No',
    taskId: raw.taskId || raw.id || `T-${Math.random().toString(36).slice(2, 7)}`,
    control: raw.control || '—',
  });
}
function recordsToTasks(records) {
  return records.filter(r => r.owner).map(r => {
    const yearMap = { 'Year 1': '2023-01-15', 'Year 2': '2024-01-15', 'Year 3': '2025-01-15' };
    return evaluateSLA({
      employee: r.owner, team: r.team || '—', severity: r.severity || 'Medium',
      status: r.trend === 'Resolved' ? 'Closed' : 'Open',
      createdAt: yearMap[r.year] || new Date().toISOString(),
      resolvedAt: r.trend === 'Resolved' ? '2024-12-31' : null,
      reopened: 'No', taskId: r.id, control: r.control,
    });
  });
}
export async function loadPerformanceData({ uploadedCSV, pdfRecords }) {
  if (uploadedCSV?.length) return { source: 'upload', tasks: uploadedCSV.map(normalizeTask), warning: null };
  try {
    const res = await fetch('/performance.csv');
    if (res.ok) {
      const text = await res.text();
      return { source: 'folder', tasks: parseCSVText(text).map(normalizeTask), warning: null };
    }
  } catch {}
  const tasks = recordsToTasks(pdfRecords || []);
  const warning = tasks.length
    ? '⚠️ SLA dates estimated from year buckets. Upload performance.csv for precise SLA.'
    : '⚠️ No performance.csv found and no owner tags in PDFs. Performance panels unavailable.';
  return { source: 'pdf', tasks, warning };
}
