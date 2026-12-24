import { useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Calendar, Download, Filter } from 'lucide-react';

const YEAR_INDEX = { 'Year 1': 1, 'Year 2': 2, 'Year 3': 3 };
const YEARS = ['Year 1', 'Year 2', 'Year 3'];
const GRANULARITIES = [
  { key: 'year',    label: '📅 Year' },
  { key: 'quarter', label: '📊 Quarter' },
  { key: 'month',   label: '📆 Month' },
  { key: 'week',    label: '🗓️ Week' },
];
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function splitIntoPeriods(records, count, amountKey) {
  if (count === 1) {
    return [{ period: 'All', exposure: records.reduce((s, r) => s + (r[amountKey] || 0), 0), count: records.length }];
  }
  const chunkSize = Math.max(1, Math.ceil(records.length / count));
  const periods = [];
  for (let i = 0; i < count; i++) {
    const chunk = records.slice(i * chunkSize, (i + 1) * chunkSize);
    periods.push({
      exposure: chunk.reduce((s, r) => s + (r[amountKey] || 0), 0),
      count: chunk.length,
    });
  }
  return periods;
}

export default function TimeGranularity({ aligned }) {
  const [year, setYear] = useState('Overall');
  const [granularity, setGranularity] = useState('quarter');
  const [chartType, setChartType] = useState('bar');

  const { chartData, tableRows, totals } = useMemo(() => {
    const amountKeys = { 'Year 1': 'amountY1', 'Year 2': 'amountY2', 'Year 3': 'amountY3' };
    const fileKeys = { 'Year 1': 'fileY1', 'Year 2': 'fileY2', 'Year 3': 'fileY3' };

    // OVERALL mode
    if (year === 'Overall') {
      const periodNames = granularity === 'year' ? ['Year'] :
                          granularity === 'quarter' ? QUARTERS :
                          granularity === 'month' ? MONTHS :
                          Array.from({ length: 52 }, (_, i) => `W${i + 1}`);

      const chartData = periodNames.map((period, i) => {
        const row = { period };
        YEARS.forEach(y => {
          const recordsInYear = aligned.filter(r => r[fileKeys[y]] !== '—');
          const count = granularity === 'year' ? 1 :
                       granularity === 'quarter' ? 4 :
                       granularity === 'month' ? 12 : 52;
          const periods = splitIntoPeriods(recordsInYear, count, amountKeys[y]);
          row[y] = periods[i]?.exposure || 0;
        });
        return row;
      });

      const filtered = granularity === 'week'
        ? chartData.filter(r => r['Year 1'] || r['Year 2'] || r['Year 3'])
        : chartData;

      const tableRows = filtered.map(r => ({
        period: r.period,
        y1: r['Year 1'] || 0,
        y2: r['Year 2'] || 0,
        y3: r['Year 3'] || 0,
        total: (r['Year 1'] || 0) + (r['Year 2'] || 0) + (r['Year 3'] || 0),
      }));

      return {
        chartData: filtered,
        tableRows,
        totals: {
          y1: aligned.reduce((s, r) => s + (r.amountY1 || 0), 0),
          y2: aligned.reduce((s, r) => s + (r.amountY2 || 0), 0),
          y3: aligned.reduce((s, r) => s + (r.amountY3 || 0), 0),
        },
      };
    }

    // SINGLE YEAR mode
    const amtKey = amountKeys[year];
    const fileKey = fileKeys[year];
    const recordsInYear = aligned.filter(r => r[fileKey] !== '—');
    const periodNames = granularity === 'year' ? ['Full Year'] :
                        granularity === 'quarter' ? QUARTERS :
                        granularity === 'month' ? MONTHS :
                        Array.from({ length: 52 }, (_, i) => `W${i + 1}`);
    const periods = splitIntoPeriods(recordsInYear, periodNames.length, amtKey);

    const chartData = periodNames.map((p, i) => ({
      period: p,
      exposure: periods[i]?.exposure || 0,
      count: periods[i]?.count || 0,
    }));

    const filtered = granularity === 'week' ? chartData.filter(r => r.count > 0) : chartData;

    return {
      chartData: filtered,
      tableRows: filtered.map(r => ({ period: r.period, exposure: r.exposure, count: r.count })),
      totals: {
        total: recordsInYear.reduce((s, r) => s + (r[amtKey] || 0), 0),
        count: recordsInYear.length,
      },
    };
  }, [aligned, year, granularity]);

  const downloadExcel = async () => {
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Time Analysis');
    const teal = { argb: 'FF1E3A8A' };

    ws.getCell('A1').value = `${year} — ${granularity.toUpperCase()}`;
    ws.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: teal };
    ws.mergeCells('A1:H1');

    if (year === 'Overall') {
      ws.getRow(3).values = ['Period', 'Year 1 (₹)', 'Year 2 (₹)', 'Year 3 (₹)', 'Total (₹)'];
      ws.getRow(3).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: teal };
      tableRows.forEach(r => ws.addRow([r.period, r.y1, r.y2, r.y3, r.total]));
    } else {
      ws.getRow(3).values = ['Period', 'Exposure (₹)', 'Findings'];
      ws.getRow(3).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: teal };
      tableRows.forEach(r => ws.addRow([r.period, r.exposure, r.count]));
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${year.replace(/ /g, '-')}-${granularity}-analysis.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 16, background: 'var(--bg)', borderRadius: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Filter size={16} style={{ color: 'var(--muted)' }} />
          <span style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 600 }}>Scope:</span>
          <select value={year} onChange={e => setYear(e.target.value)} style={selStyle}>
            <option value="Overall">🌐 Overall (All 3 Years)</option>
            <option value="Year 1">Year 1 (2023)</option>
            <option value="Year 2">Year 2 (2024)</option>
            <option value="Year 3">Year 3 (2025)</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {GRANULARITIES.map(g => (
            <button key={g.key} onClick={() => setGranularity(g.key)}
              style={{ padding: '8px 14px', background: granularity === g.key ? 'var(--primary)' : 'var(--card)', color: granularity === g.key ? '#001a3d' : 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12, fontWeight: granularity === g.key ? 700 : 400, cursor: 'pointer' }}>
              {g.label}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <button onClick={downloadExcel}
            style={{ padding: '10px 18px', background: 'var(--success)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Download size={15} /> 📥 Download Excel
          </button>
        </div>
      </div>

      {/* KPIs */}
      {year === 'Overall' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div className="kpi"><div className="kpi-label">Year 1</div><div className="kpi-value">₹{(totals.y1 / 1e5).toFixed(1)}L</div></div>
          <div className="kpi"><div className="kpi-label">Year 2</div><div className="kpi-value">₹{(totals.y2 / 1e5).toFixed(1)}L</div></div>
          <div className="kpi danger"><div className="kpi-label">Year 3</div><div className="kpi-value">₹{(totals.y3 / 1e5).toFixed(1)}L</div></div>
          <div className="kpi"><div className="kpi-label">3-Year Total</div><div className="kpi-value">₹{((totals.y1 + totals.y2 + totals.y3) / 1e5).toFixed(1)}L</div></div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="kpi"><div className="kpi-label">Year Total</div><div className="kpi-value">₹{(totals.total / 1e5).toFixed(1)}L</div></div>
          <div className="kpi"><div className="kpi-label">Findings</div><div className="kpi-value">{totals.count}</div></div>
          <div className="kpi"><div className="kpi-label">Avg per Period</div><div className="kpi-value">₹{(totals.total / Math.max(1, tableRows.filter(r => r.count > 0).length) / 1e5).toFixed(2)}L</div></div>
        </div>
      )}

      {/* Chart */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
        <ResponsiveContainer width="100%" height={340}>
          {year === 'Overall' ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="period" stroke="var(--muted)" fontSize={11} />
              <YAxis stroke="var(--muted)" />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
              <Legend />
              <Bar dataKey="Year 1" fill="#58a6ff" />
              <Bar dataKey="Year 2" fill="#d29922" />
              <Bar dataKey="Year 3" fill="#f85149" />
            </BarChart>
          ) : (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="period" stroke="var(--muted)" fontSize={11} />
              <YAxis stroke="var(--muted)" />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
              <Bar dataKey="exposure" fill="#58a6ff" name="Exposure" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
        <table style={{ width: '100%', fontSize: 12 }}>
          <thead style={{ position: 'sticky', top: 0, background: 'var(--bg)' }}>
            {year === 'Overall' ? (
              <tr><th>Period</th><th style={{ textAlign: 'right' }}>Y1</th><th style={{ textAlign: 'right' }}>Y2</th><th style={{ textAlign: 'right' }}>Y3</th><th style={{ textAlign: 'right' }}>Total</th></tr>
            ) : (
              <tr><th>Period</th><th style={{ textAlign: 'right' }}>Exposure</th><th style={{ textAlign: 'right' }}>Findings</th></tr>
            )}
          </thead>
          <tbody>
            {year === 'Overall' ? (
              tableRows.map((r, i) => (
                <tr key={i}>
                  <td><b>{r.period}</b></td>
                  <td style={{ textAlign: 'right' }}>{r.y1 ? `₹${(r.y1 / 1e5).toFixed(2)}L` : '—'}</td>
                  <td style={{ textAlign: 'right' }}>{r.y2 ? `₹${(r.y2 / 1e5).toFixed(2)}L` : '—'}</td>
                  <td style={{ textAlign: 'right', color: r.y3 > r.y1 ? 'var(--danger)' : 'inherit' }}>{r.y3 ? `₹${(r.y3 / 1e5).toFixed(2)}L` : '—'}</td>
                  <td style={{ textAlign: 'right' }}>₹{(r.total / 1e5).toFixed(2)}L</td>
                </tr>
              ))
            ) : (
              tableRows.map((r, i) => (
                <tr key={i}>
                  <td><b>{r.period}</b></td>
                  <td style={{ textAlign: 'right' }}>{r.exposure ? `₹${r.exposure.toLocaleString('en-IN')}` : '—'}</td>
                  <td style={{ textAlign: 'right' }}>{r.count}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const selStyle = { padding: '8px 12px', background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--primary)', borderRadius: 6, fontSize: 13, fontWeight: 600 };
