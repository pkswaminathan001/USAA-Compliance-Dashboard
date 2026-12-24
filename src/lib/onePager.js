import jsPDF from 'jspdf';

const inr = n => {
  if (!n) return 'Rs 0';
  if (n >= 1e7) return `Rs ${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `Rs ${(n / 1e5).toFixed(2)} L`;
  if (n >= 1e3) return `Rs ${(n / 1e3).toFixed(1)} K`;
  return `Rs ${n}`;
};

export function exportOnePager(aligned, kpis) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, 34, 'F');
  doc.setTextColor(241, 245, 249);
  doc.setFontSize(18);
  doc.text('Compliance Intelligence', 14, 14);
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Executive Summary · ${new Date().toLocaleDateString()}`, 14, 21);
  doc.text(`${aligned.length} records analysed`, W - 14, 21, { align: 'right' });

  // Composite score ring (simple visual)
  const total = aligned.length || 1;
  const escalated = aligned.filter(r => r.trend === 'Escalated').length;
  const newRisks = aligned.filter(r => r.trend === 'New in Year 3').length;
  const resolved = aligned.filter(r => r.trend === 'Resolved').length;
  const score = Math.max(0, Math.min(100, Math.round(
    100 - (escalated / total) * 60 - (newRisks / total) * 40 + (resolved / total) * 30
  )));
  const band = score >= 75 ? [16, 185, 129] : score >= 50 ? [245, 158, 11] : [239, 68, 68];

  doc.setTextColor(241, 245, 249);
  doc.setFontSize(40);
  doc.text(String(score), 14, 56);
  doc.setFontSize(10);
  doc.setTextColor(...band);
  doc.text(score >= 75 ? 'STRONG' : score >= 50 ? 'MODERATE' : 'AT RISK', 14, 62);
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.text('Composite Risk Score / 100', 14, 67);

  // KPI tiles
  const tiles = [
    { label: 'Total Changes', value: kpis.totalChanges || 0 },
    { label: 'New Risks',     value: kpis.newRisks || 0 },
    { label: 'Resolved',      value: kpis.resolved || 0 },
    { label: 'Exposure Delta', value: inr(kpis.delta) },
  ];
  let x = 90;
  tiles.forEach(t => {
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(x, 44, 26, 24, 3, 3, 'F');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(t.label, x + 2, 50);
    doc.setFontSize(10);
    doc.setTextColor(241, 245, 249);
    doc.text(String(t.value), x + 2, 62);
    x += 28;
  });

  // Top 3 risks
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Top 3 Risks by Exposure', 14, 84);
  doc.setDrawColor(148, 163, 184);
  doc.line(14, 87, W - 14, 87);

  const top3 = [...aligned].sort((a, b) => (b.amountY3 || 0) - (a.amountY3 || 0)).slice(0, 3);
  let y = 94;
  top3.forEach((r, i) => {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`#${i + 1}`, 14, y);
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(`${r.control || 'Unclassified'}`.slice(0, 60), 22, y);
    doc.setTextColor(239, 68, 68);
    doc.text(inr(r.amountY3), W - 14, y, { align: 'right' });
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.text(`${r.trend} · Y3 p.${r.pageY3}`, 22, y + 4);
    y += 12;
  });

  // Trend distribution as text bars
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Trend Distribution', 14, y + 10);
  doc.line(14, y + 13, W - 14, y + 13);

  const trends = ['Consistent', 'Escalated', 'New in Year 3', 'Resolved', 'Matched'];
  const trendCounts = trends.map(t => ({ t, n: aligned.filter(r => r.trend === t).length }));
  const maxTrend = Math.max(...trendCounts.map(t => t.n), 1);

  let ty = y + 20;
  trendCounts.forEach(tc => {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(tc.t, 14, ty + 3);
    const barW = (tc.n / maxTrend) * 100;
    doc.setFillColor(59, 130, 246);
    doc.rect(60, ty, barW, 4, 'F');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(String(tc.n), 62 + barW, ty + 3);
    ty += 8;
  });

  // Footer
  doc.setDrawColor(148, 163, 184);
  doc.line(14, 280, W - 14, 280);
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Confidential · Generated offline · Compliance Dashboard v1.0', 14, 285);
  doc.text(`Generated ${new Date().toISOString()}`, W - 14, 285, { align: 'right' });

  doc.save(`executive-summary-${Date.now()}.pdf`);
}
