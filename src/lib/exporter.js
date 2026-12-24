import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const money = n => 'Rs ' + Number(n || 0).toLocaleString('en-IN');

function stamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

// Compute totals safely from aligned array (never trust undefined)
function computeFinancials(aligned) {
  const penaltyY1 = aligned.reduce((s, r) => s + (r.control === 'Penalty' && r.amountY1 > 0 ? r.amountY1 : 0), 0);
  const penaltyY2 = aligned.reduce((s, r) => s + (r.control === 'Penalty' && r.amountY2 > 0 ? r.amountY2 : 0), 0);
  const penaltyY3 = aligned.reduce((s, r) => s + (r.control === 'Penalty' && r.amountY3 > 0 ? r.amountY3 : 0), 0);

  const totalY1 = aligned.reduce((s, r) => s + (r.amountY1 || 0), 0);
  const totalY2 = aligned.reduce((s, r) => s + (r.amountY2 || 0), 0);
  const totalY3 = aligned.reduce((s, r) => s + (r.amountY3 || 0), 0);

  return {
    penalty: { y1: penaltyY1, y2: penaltyY2, y3: penaltyY3, delta: penaltyY3 - penaltyY1 },
    total:   { y1: totalY1,   y2: totalY2,   y3: totalY3,   delta: totalY3 - totalY1 },
  };
}

/* ---------- Comparison report -> PDF ---------- */
export function exportComparisonPDF(aligned, kpis) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const fin = computeFinancials(aligned);

  // Header
  doc.setFontSize(16);
  doc.text('COMPLIANCE REVIEW — 3-YEAR ANALYSIS', 14, 15);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}  |  Records: ${aligned.length}`, 14, 21);

  const safeKpis = {
    totalChanges: kpis?.totalChanges || 0,
    newRisks:     kpis?.newRisks || 0,
    missing:      kpis?.missing || 0,
    delta:        kpis?.delta || 0,
  };

  // KPI boxes
  autoTable(doc, {
    startY: 26,
    head: [['Total Changes', 'New Risks (Y3)', 'Open Items (Missing)', 'Exposure Delta']],
    body: [[
      String(safeKpis.totalChanges),
      String(safeKpis.newRisks),
      String(safeKpis.missing),
      money(safeKpis.delta),
    ]],
    theme: 'grid',
    headStyles: { fillColor: [88, 166, 255], halign: 'center' },
    bodyStyles: { halign: 'center', fontSize: 14, fontStyle: 'bold' },
  });

  // Headline narrative
  const narrative = [
    `• ${safeKpis.newRisks} new compliance issue(s) appeared in Year 3.`,
    `• ${safeKpis.missing} item(s) from prior years require closure evidence.`,
    `• Total exposure changed from ${money(fin.total.y1)} to ${money(fin.total.y3)}.`,
  ];
  doc.setFontSize(10);
  doc.text('Headline Findings:', 14, doc.lastAutoTable.finalY + 10);
  doc.setFontSize(9);
  narrative.forEach((line, i) => doc.text(line, 16, doc.lastAutoTable.finalY + 18 + i * 5));

  // Financial Summary table — NOW calculated from `aligned`, not `financials`
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 45,
    head: [['Financial Concept', 'Year 1', 'Year 2', 'Year 3', 'Change Y1 -> Y3']],
    body: [
      ['Regulatory Penalty', money(fin.penalty.y1), money(fin.penalty.y2), money(fin.penalty.y3), money(fin.penalty.delta)],
      ['Total Exposure',     money(fin.total.y1),   money(fin.total.y2),   money(fin.total.y3),   money(fin.total.delta)],
    ],
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59] },
  });

  // Detail table — safe Y3 Amount
  const body = aligned.map(r => [
    r.control || '—',
    (r.topic || '').replace(/_/g, ' '),
    r.pageY1 || '—',
    r.pageY2 || '—',
    r.pageY3 || '—',
    money(r.amountY3),                    // ✅ Safe
    r.trend || '—',
  ]);

  autoTable(doc, {
    startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 120,
    head: [['Control', 'Finding', 'Y1 p.', 'Y2 p.', 'Y3 p.', 'Y3 Amount', 'Status']],
    body: body.length ? body : [['—', 'No records found', '—', '—', '—', '—', '—']],
    theme: 'striped',
    headStyles: { fillColor: [88, 166, 255] },
    styles: { fontSize: 8 },
  });

  doc.save(`compliance-report-${stamp()}.pdf`);
}

/* ---------- Comparison report -> Excel ---------- */
export function exportComparisonExcel(aligned, kpis) {
  const wb = XLSX.utils.book_new();
  const fin = computeFinancials(aligned);

  const safeKpis = {
    totalChanges: kpis?.totalChanges || 0,
    newRisks:     kpis?.newRisks || 0,
    missing:      kpis?.missing || 0,
    delta:        kpis?.delta || 0,
  };

  // Executive Summary Sheet — now with correct math
  const exec = [
    ['COMPLIANCE REVIEW — 3-YEAR ANALYSIS'],
    [],
    ['HEADLINE FINDINGS'],
    ['Total Changes', safeKpis.totalChanges],
    ['New Risks (Y3)', safeKpis.newRisks],
    ['Open Items (Missing)', safeKpis.missing],
    [],
    ['FINANCIAL SUMMARY'],
    ['Concept', 'Year 1', 'Year 2', 'Year 3', 'Change Y1 -> Y3'],
    ['Penalty',        fin.penalty.y1, fin.penalty.y2, fin.penalty.y3, fin.penalty.delta],
    ['Total Exposure', fin.total.y1,   fin.total.y2,   fin.total.y3,   fin.total.delta],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(exec), 'Executive Summary');

  // Detailed Register
  const detail = [
    ['#', 'Control Area', 'Finding', 'Y1 p.', 'Y2 p.', 'Y3 p.', 'Y1 Amount', 'Y2 Amount', 'Y3 Amount', 'Status'],
    ...aligned.map((r, i) => [
      i + 1,
      r.control || '—',
      (r.topic || '').replace(/_/g, ' '),
      r.pageY1 || '—',
      r.pageY2 || '—',
      r.pageY3 || '—',
      r.amountY1 || 0,
      r.amountY2 || 0,
      r.amountY3 || 0,
      r.trend || '—',
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(detail), 'Detailed Register');

  // Penalty Trend
  const penalty = [
    ['Year', 'Penalty (Rs)'],
    ['Y1', fin.penalty.y1],
    ['Y2', fin.penalty.y2],
    ['Y3', fin.penalty.y3],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(penalty), '📊 Penalty Trend');

  // Risk Distribution
  const dist = [['Control Area', 'Count']];
  const counts = {};
  aligned.forEach(r => { counts[r.control || 'Unclassified'] = (counts[r.control || 'Unclassified'] || 0) + 1; });
  Object.entries(counts).forEach(([k, v]) => dist.push([k, v]));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dist), '📊 Risk Distribution');

  XLSX.writeFile(wb, `compliance-report-${stamp()}.xlsx`);
}

/* ---------- Q&A Transcript -> PDF ---------- */
export function exportChatTranscript(messages) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFontSize(14);
  doc.text('Q&A Transcript — Compliance Dashboard', 14, 15);
  doc.setFontSize(9);
  doc.text(`Exported: ${new Date().toLocaleString()}  |  Messages: ${messages.length}`, 14, 21);

  autoTable(doc, {
    startY: 26,
    head: [['#', 'Role', 'Message', 'Citations']],
    body: messages.map((m, i) => [
      i + 1,
      m.role === 'user' ? 'You' : 'Bot',
      (m.text || '').substring(0, 500),
      (m.citations || []).join(', ') || '—',
    ]),
    theme: 'grid',
    headStyles: { fillColor: [88, 166, 255] },
    styles: { fontSize: 8, cellWidth: 'wrap' },
  });

  doc.save(`qa-transcript-${stamp()}.pdf`);
}
