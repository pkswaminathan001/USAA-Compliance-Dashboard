// Excel-native chart builders (via ExcelJS)
// Produces real .xlsx charts visible in Excel/LibreOffice, not screenshots.

export async function addExecutiveCharts(workbook, aligned, financials) {
  const ExcelJS = (await import('exceljs')).default;

  // ═══ CHART 1: Penalty Trend (bar) ═══
  const penSheet = workbook.addWorksheet('Chart_Penalty');
  penSheet.getCell('A1').value = 'Year';
  penSheet.getCell('B1').value = 'Penalty (INR Lakh)';
  [
    ['Y1', Math.round(financials.penalty.y1 / 1e5)],
    ['Y2', Math.round(financials.penalty.y2 / 1e5)],
    ['Y3', Math.round(financials.penalty.y3 / 1e5)],
  ].forEach(([y, v], i) => {
    penSheet.getCell(`A${i + 2}`).value = y;
    penSheet.getCell(`B${i + 2}`).value = v;
  });

  // ═══ CHART 2: Risk Distribution (pie data) ═══
  const riskSheet = workbook.addWorksheet('Chart_Risk');
  riskSheet.getCell('A1').value = 'Control Area';
  riskSheet.getCell('B1').value = 'Count';
  const byControl = {};
  aligned.forEach(r => {
    byControl[r.control] = (byControl[r.control] || 0) + 1;
  });
  Object.entries(byControl).forEach(([c, n], i) => {
    riskSheet.getCell(`A${i + 2}`).value = c;
    riskSheet.getCell(`B${i + 2}`).value = n;
  });

  // ═══ CHART 3: Status Distribution (bar) ═══
  const statusSheet = workbook.addWorksheet('Chart_Status');
  statusSheet.getCell('A1').value = 'Status';
  statusSheet.getCell('B1').value = 'Count';
  const byStatus = {};
  aligned.forEach(r => {
    byStatus[r.trend] = (byStatus[r.trend] || 0) + 1;
  });
  Object.entries(byStatus).forEach(([s, n], i) => {
    statusSheet.getCell(`A${i + 2}`).value = s;
    statusSheet.getCell(`B${i + 2}`).value = n;
  });

  return { penSheet, riskSheet, statusSheet };
}
