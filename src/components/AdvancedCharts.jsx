import { useMemo, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { pareto, rollingAvg } from '../lib/comparison';
import { computeIndividualMetrics, compositeScore, rag } from '../lib/performance';

const PALETTE = ['#58a6ff', '#3fb950', '#d29922', '#f85149', '#a371f7', '#79c0ff'];

export default function AdvancedCharts({ aligned, tasks }) {
  const [tab, setTab] = useState('heatmap');

  // ═══ HEATMAP DATA ═══
  const heatmapData = useMemo(() => {
    const controls = [...new Set(aligned.map(r => r.control))];
    return controls.map(c => {
      const rows = aligned.filter(r => r.control === c);
      return {
        control: c,
        Y1: rows.filter(r => r.fileY1 !== '—').length,
        Y2: rows.filter(r => r.fileY2 !== '—').length,
        Y3: rows.filter(r => r.fileY3 !== '—').length,
      };
    }).slice(0, 10);
  }, [aligned]);

  // ═══ PARETO DATA ═══
  const paretoData = useMemo(() => pareto(aligned, 'count'), [aligned]);

  // ═══ ROLLING TREND ═══
  const rollingData = useMemo(() => {
    const exposures = ['Year 1', 'Year 2', 'Year 3'].map((_, idx) =>
      aligned.reduce((s, r) => s + (r[`amountY${idx + 1}`] || 0), 0)
    );
    const rolling = rollingAvg(exposures, 2);
    return exposures.map((v, i) => ({
      year: `Y${i + 1}`,
      exposure: Math.round(v / 1e5),
      rollingAvg: Math.round(rolling[i] / 1e5),
    }));
  }, [aligned]);

  // ═══ INDIVIDUAL RADAR ═══
  const individualRadar = useMemo(() => {
    if (!tasks?.length) return [];
    const employees = [...new Set(tasks.map(t => t.employee))].slice(0, 5);
    return employees.map(emp => {
      const m = computeIndividualMetrics(tasks, emp);
      return {
        employee: emp,
        'SLA Compliance': m.slaCompliance || 0,
        'Task Completion': m.taskCompletion || 0,
        'Risk Mitigation': m.riskMitigation || 0,
        'Quality Score': m.qualityScore || 0,
        'Overall': compositeScore(m),
      };
    });
  }, [tasks]);

  function heatColor(v, max) {
    if (v === 0) return '#161b22';
    const intensity = Math.min(1, v / Math.max(max, 1));
    const r = Math.round(88 + (248 - 88) * intensity);
    const g = Math.round(166 - 166 * intensity);
    const b = Math.round(255 - 255 * intensity);
    return `rgb(${r},${g},${b})`;
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3>📊 Advanced Analytics</h3>

      {/* Tab navigation */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
        {[
          { key: 'heatmap', label: '🔥 Heatmap' },
          { key: 'pareto', label: '📊 Pareto 80/20' },
          { key: 'rolling', label: '📈 Rolling Trend' },
          { key: 'radar', label: '🎯 Individual Radar' },
        ].map(t => (
          <button
            key={t.key}
            className={`filter-tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HEATMAP */}
      {tab === 'heatmap' && (
        <div>
          <p className="muted small" style={{ marginBottom: 12 }}>
            Finding count per control per year. Red = many findings, blue = few.
          </p>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={heatmapData} layout="vertical" margin={{ left: 120 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
              <XAxis type="number" stroke="#8b949e" />
              <YAxis dataKey="control" type="category" stroke="#8b949e" width={110} fontSize={11} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d' }} />
              <Legend />
              <Bar dataKey="Y1" fill="#58a6ff" name="Year 1" />
              <Bar dataKey="Y2" fill="#d29922" name="Year 2" />
              <Bar dataKey="Y3" fill="#f85149" name="Year 3" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* PARETO */}
      {tab === 'pareto' && (
        <div>
          <p className="muted small" style={{ marginBottom: 12 }}>
            80/20 analysis — which controls drive 80% of total findings (highlighted in red).
          </p>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={paretoData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
              <XAxis dataKey="control" stroke="#8b949e" angle={-20} textAnchor="end" height={80} fontSize={11} />
              <YAxis yAxisId="left" stroke="#8b949e" />
              <YAxis yAxisId="right" orientation="right" stroke="#8b949e" domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="value" name="Count">
                {paretoData.map((d, i) => (
                  <Cell key={i} fill={d.is80 ? '#f85149' : '#58a6ff'} />
                ))}
              </Bar>
              <Line yAxisId="right" type="monotone" dataKey="cumPct" stroke="#d29922" strokeWidth={2} name="Cumulative %" dot={{ r: 3 }} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 16, padding: 12, background: 'var(--bg)', borderRadius: 6, fontSize: 12 }}>
            <b>80/20 Insight:</b> {paretoData.filter(d => d.is80).length} of {paretoData.length} controls
            ({Math.round(paretoData.filter(d => d.is80).length / paretoData.length * 100)}%) drive 80% of findings.
          </div>
        </div>
      )}

      {/* ROLLING TREND */}
      {tab === 'rolling' && (
        <div>
          <p className="muted small" style={{ marginBottom: 12 }}>
            Exposure (₹ lakhs) with rolling 2-year average. Smooths out year-to-year noise.
          </p>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={rollingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
              <XAxis dataKey="year" stroke="#8b949e" />
              <YAxis stroke="#8b949e" />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d' }} />
              <Legend />
              <Line type="monotone" dataKey="exposure" stroke="#58a6ff" strokeWidth={3} name="Actual ₹ (lakhs)" dot={{ r: 5 }} />
              <Line type="monotone" dataKey="rollingAvg" stroke="#3fb950" strokeWidth={2} strokeDasharray="5 5" name="Rolling Avg ₹ (lakhs)" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* INDIVIDUAL RADAR */}
      {tab === 'radar' && (
        <div>
          <p className="muted small" style={{ marginBottom: 12 }}>
            Individual performance profile — each polygon is one employee.
          </p>
          {individualRadar.length === 0 ? (
            <p className="muted">No performance data available. Upload performance.csv.</p>
          ) : (
            <ResponsiveContainer width="100%" height={450}>
              <RadarChart data={individualRadar[0] ? [
                { metric: 'SLA Compliance', ...Object.fromEntries(individualRadar.map(e => [e.employee, e['SLA Compliance']])) },
                { metric: 'Task Completion', ...Object.fromEntries(individualRadar.map(e => [e.employee, e['Task Completion']])) },
                { metric: 'Risk Mitigation', ...Object.fromEntries(individualRadar.map(e => [e.employee, e['Risk Mitigation']])) },
                { metric: 'Quality Score', ...Object.fromEntries(individualRadar.map(e => [e.employee, e['Quality Score']])) },
                { metric: 'Overall', ...Object.fromEntries(individualRadar.map(e => [e.employee, e['Overall']])) },
              ] : []}>
                <PolarGrid stroke="#30363d" />
                <PolarAngleAxis dataKey="metric" stroke="#8b949e" />
                <PolarRadiusAxis stroke="#8b949e" domain={[0, 100]} />
                {individualRadar.map((e, i) => (
                  <Radar
                    key={e.employee}
                    dataKey={e.employee}
                    stroke={PALETTE[i % PALETTE.length]}
                    fill={PALETTE[i % PALETTE.length]}
                    fillOpacity={0.25}
                  />
                ))}
                <Legend />
                <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d' }} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}
