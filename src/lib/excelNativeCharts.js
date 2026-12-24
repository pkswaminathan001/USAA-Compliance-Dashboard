// This function takes the ExcelJS workbook and adds native charts
export function addNativeExcelCharts(workbook, aligned, financials) {
  // 1. Create Data Sheet for Penalty
  const wsPen = workbook.addWorksheet('Native Penalty Data');
  wsPen.getCell('A1').value = 'Year';
  wsPen.getCell('B1').value = 'Penalty (INR)';
  wsPen.addRow(['Year 1', financials.penalty.y1 || 0]);
  wsPen.addRow(['Year 2', financials.penalty.y2 || 0]);
  wsPen.addRow(['Year 3', financials.penalty.y3 || 0]);

  // 2. Create Chart Sheet
  const wsChart = workbook.addWorksheet('📊 Native Penalty Chart');
  
  // Add Native Bar Chart
  try {
    const chart = workbook.addChart({
      type: 'bar',
      title: { name: 'Regulatory Penalty Exposure (INR)' },
      series: [{
        name: 'Penalty',
        categories: 'Native Penalty Data!$A$2:$A$4',
        values: 'Native Penalty Data!$B$2:$B$4',
      }],
      position: {
        anchor: { col: 1, row: 1 },
        end: { col: 10, row: 20 }
      }
    });
    wsChart.addChart(chart);
  } catch (e) {
    console.warn('Native chart creation failed:', e);
  }
}
