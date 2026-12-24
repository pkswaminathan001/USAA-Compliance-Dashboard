import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { Calendar, TrendingUp, TrendingDown, ArrowRight, Info } from 'lucide-react';

const PALETTE = ['#58a6ff', '#d29922', '#f85149', '#3fb950', '#a371f7', '#79c0ff'];

const YEAR_INDEX = { 'Year 1': 1, 'Year 2': 2, 'Year 3': 3 };

export default function YearVsYear({ aligned }) {
  const [yearA, setYearA] = useState('Year 1');
  const [yearB, setYearB] = useState('Year 3');
  const [view, setView] = useState('summary'); // summary | control | findings

  const idxA = YEAR_INDEX[yearA] || 1;
  const idxB = YEAR_INDEX[yearB] || 3;

  // ═══ SUMMARY METRICS ═══
  const summary = useMemo(() => {
    const totalA = aligned.reduce((s, r) => s + (r[`amountY${idxA}`] || 0), 0);
    const totalB = aligned.reduce((s, r) => s + (r[`amountY${idxB}`] || 0), 0);
    const countA = aligned.filter(r => r[`fileY${idxA}`] !== '—').length;
    const countB = aligned.filter(r => r[`fileY${idxB}`] !== '—').length;
    const delta = totalB - totalA;
    const pctChange = totalA > 0 ? Math.round((delta / totalA) * 100) : null;

    // Count statuses
    let worsened = 0, improved = 0, unchanged = 0, newInB = 0, missingInB = 0;
    aligned.forEach(r => {
      const hasA = r[`fileY${idxA}`] !== '—';
      const hasB = r[`fileY${idxB}`] !== '—';
      const amtA = r[`amountY${idxA}`] || 0;
      const amtB = r[`amountY${idxB}`] || 0;

      if (!hasA && hasB) newInB++;
      else if (hasA && !hasB) missingInB++;
      else if (amtB > amtA) worsened++;
      else if (amtB < amtA) improved++;
      else unchanged++;
    });

    return { totalA, totalB, delta, pctChange, countA, countB, worsened, improved, unchanged, newInB, missingInB };
  }, [aligned, idxA, idxB]);

  // ═══ PER-CONTROL BREAKDOWN ═══
  const byControl = useMemo(() => {
    const map = {};
    aligned.forEach(r => {
      if (!map[r.control]) {
        map[r.control] = { control: r.control, countA: 0, countB: 0, amountA: 0, amountB: 0 };
      }
      if (r[`fileY${idxA}`] !== '—') map[r.control].countA++;
      if (r[`fileY${idxB}`] !== '—') map[r.control].countB++;
      map[r.control].amountA += r[`amountY${idxA}`] || 0;
      map[r.control].amountB += r[`amountY${idxB}`] || 0;
    });
    return Object.values(map).sort((a, b) => (b.amountB + b.countB) - (a.amountB + a.countB));
  }, [aligned, idxA, idxB]);

  // ═══ CHANGED FINDINGS ═══
  const changedFindings = useMemo(() => {
    return aligned.filter(r => {
      const hasA = r[`fileY${idxA}`] !== '—';
      const hasB = r[`fileY${idxB}`] !== '—';
      const amtA = r[`amountY${idxA}`] || 0;
      const amtB = r[`amountY${idxB}`] || 0;
      return hasA !== hasB || amtA !== amtB;
    }).map(r => {
      const hasA = r[`fileY${idxA}`] !== '—';
      const hasB = r[`fileY${idxB}`] !== '—';
      const amtA = r[`amountY${idxA}`] || 0;
      const amtB = r[`amountY${idxB}`] || 0;
      let changeType = 'Unchanged';
      if (!hasA && hasB) changeType = 'New';
      else if (hasA && !hasB) changeType = 'Missing';
      else if (amtB > amtA) changeType = 'Worsened';
      else if (amtB < amtA) changeType = 'Improved';
      return { ...r, changeType, amtA, amtB, delta: amtB - amtA };
    });
  }, [aligned, idxA, idxB]);

  // ═══ AUTO INSIGHT ═══
  const insight = useMemo(() => {
    if (summary.pctChange === null) {
      return `${yearA} had no financial amounts. ${yearB} has ${summary.totalB.toLocaleString('en-IN')} in new exposure.`;
    }
    if (summary.pctChange > 100) {
      return `Critical escalation: Exposure grew ${summary.pctChange}% from ${yearA} to ${yearB}. ${summary.worsened} items worsened, ${summary.newInB} new findings appeared. Immediate board attention required.`;
    }
    if (summary.pctChange > 20) {
      return `Significant increase: ${summary.pctChange}% growth from ${yearA} to ${yearB}. Monitor closely — ${summary.worsened} items worsened.`;
    }
    if (summary.pctChange > 0) {
      return `Moderate change: Exposure grew ${summary.pctChange}% from ${yearA} to ${yearB}. ${summary.newInB} new findings, ${summary.improved} improved.`;
    }
    if (summary.pctChange < 0) {
      return `Improvement detected: Exposure decreased ${Math.abs(summary.pctChange)}% from ${yearA} to ${yearB}. ${summary.improved} items improved, but ${summary.newInB} new findings still appeared.`;
    }
    return `No material change between ${yearA} and ${yearB}.`;
  }, [summary, yearA, yearB]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ═══ CONTROLS ═══ */}
      <div style={{
        display: 'flex',
        gap: 16,
        alignItems: 'center',
        padding: 16,
        background: 'var(--bg)',
        borderRadius: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={16} style={{ color: 'var(--muted)' }} />
          <span style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 600 }}>Compare</span>
        </div>
        <select
          value={yearA}
          onChange={e => setYearA(e.target.value)}
          style={{
            padding: '8px 12px', background: 'var(--card)', color: 'var(--text)',
            border: '1px solid var(--primary)', borderRadius: 6, fontSize: 13, fontWeight: 600,
          }}
        >
          <option value="Year 1">Year 1 (2023)</option>
          <option value="Year 2">Year 2 (2024)</option>
          <option value="Year 3">Year 3 (2025)</option>
        </select>
        <ArrowRight size={16} style={{ color: 'var(--muted)' }} />
        <select
          value={yearB}
          onChange={e => setYearB(e.target.value)}
          style={{
            padding: '8px 12px', background: 'var(--card)', color: 'var(--text)',
            border: '1px solid var(--primary)', borderRadius: 6, fontSize: 13, fontWeight: 600,
          }}
        >
          <option value="Year 1">Year 1 (2023)</option>
          <option value="Year 2">Year 2 (2024)</option>
          <option value="Year 3">Year 3 (2025)</option>
        </select>
        {yearA === yearB && (
          <span style={{ fontSize: 12, color: 'var(--warning)' }}>⚠️ Select two different years</span>
        )}
      </div>

      {/* ═══ KPI CARDS ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <div className="kpi">
          <div className="kpi-label">{yearA} Total Exposure</div>
          <div className="kpi-value">₹{(summary.totalA / 1e5).toFixed(1)}L</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{summary.countA} findings</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">{yearB} Total Exposure</div>
          <div className="kpi-value">₹{(summary.totalB / 1e5).toFixed(1)}L</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{summary.countB} findings</div>
        </div>
        <div className={`kpi ${summary.delta > 0 ? 'danger' : 'ok'}`}>
          <div className="kpi-label">Change</div>
          <div className="kpi-value" style={{ color: summary.delta > 0 ? 'var(--danger)' : 'var(--success)' }}>
            {summary.delta > 0 ? '▲' : '▼'} ₹{Math.abs(summary.delta / 1e5).toFixed(1)}L
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
            {summary.pctChange !== null ? `${summary.pctChange > 0 ? '+' : ''}${summary.pctChange}%` : '—'}
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Status Change</div>
          <div className="kpi-value">{summary.worsened + summary.improved + summary.newInB + summary.missingInB}</div>
          <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
            {summary.worsened}↓ · {summary.improved}↑ · {summary.newInB} new · {summary.missingInB} missing
          </div>
        </div>
      </div>

      {/* ═══ INSIGHT BANNER ═══ */}
      <div style={{
        background: 'rgba(88,166,255,0.08)',
        borderLeft: '4px solid var(--primary)',
        borderRadius: 6,
        padding: 14,
        fontSize: 13,
        lineHeight: 1.5,
      }}>
        <b>💡 Insight:</b> {insight}
      </div>

      {/* ═══ VIEW TABS ═══ */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { key: 'summary', label: '📊 Summary' },
          { key: 'control', label: '📈 By Control' },
          { key: 'findings', label: '📋 Changed Findings' },
        ].map(v => (
          <button
            key={v.key}
            onClick={() => setView(v.key)}
            style={{
              padding: '8px 16px',
              background: view === v.key ? 'var(--primary)' : 'var(--card)',
              color: view === v.key ? '#001a3d' : 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: view === v.key ? 700 : 400,
              cursor: 'pointer',
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* ═══ VIEW: SUMMARY ═══ */}
      {view === 'summary' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Exposure Comparison
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: yearA, exposure: Math.round(summary.totalA / 1e5), findings: summary.countA },
                { name: yearB, exposure: Math.round(summary.totalB / 1e5), findings: summary.countB },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
                <Legend />
                <Bar dataKey="exposure" fill="#58a6ff" name="Exposure (₹L)" />
                <Bar dataKey="findings" fill="#d29922" name="Findings Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Change Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Worsened', value: summary.worsened, color: '#f85149' },
                    { name: 'Improved', value: summary.improved, color: '#3fb950' },
                    { name: 'New', value: summary.newInB, color: '#d29922' },
                    { name: 'Missing', value: summary.missingInB, color: '#8b949e' },
                    { name: 'Unchanged', value: summary.unchanged, color: '#58a6ff' },
                  ].filter(d => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {[
                    { color: '#f85149' }, { color: '#3fb950' }, { color: '#d29922' }, { color: '#8b949e' }, { color: '#58a6ff' }
                  ].map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ═══ VIEW: BY CONTROL ═══ */}
      {view === 'control' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
            Exposure by Control Area — {yearA} vs {yearB}
          </h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={byControl.map(c => ({
              control: c.control,
              [yearA]: Math.round(c.amountA / 1e5),
              [yearB]: Math.round(c.amountB / 1e5),
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="control" stroke="var(--muted)" angle={-20} textAnchor="end" height={100} fontSize={11} />
              <YAxis stroke="var(--muted)" />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
              <Legend />
              <Bar dataKey={yearA} fill="#58a6ff" />
              <Bar dataKey={yearB} fill="#f85149" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ═══ VIEW: FINDINGS ═══ */}
      {view === 'findings' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ margin: 0, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Changed Findings ({changedFindings.length} of {aligned.length})
            </h3>
          </div>
          <div style={{ maxHeight: 500, overflow: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12 }}>
              <thead style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 1 }}>
                <tr>
                  <th>Control Area</th>
                  <th>Finding</th>
                  <th style={{ textAlign: 'right' }}>{yearA}</th>
                  <th style={{ textAlign: 'right' }}>{yearB}</th>
                  <th style={{ textAlign: 'right' }}>Δ</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {changedFindings.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: 'var(--muted)' }}>
                    No changes detected between {yearA} and {yearB}
                  </td></tr>
                ) : (
                  changedFindings.map((r, i) => {
                    const badge = r.changeType === 'Worsened' ? 'danger' :
                                  r.changeType === 'Improved' ? 'good' :
                                  r.changeType === 'New' ? 'warn' : 'neutral';
                    return (
                      <tr key={i}>
                        <td>{r.control}</td>
                        <td>{r.topic?.replace(/_/g, ' ').slice(0, 40)}</td>
                        <td style={{ textAlign: 'right' }}>{r.amtA ? `₹${(r.amtA / 1e5).toFixed(1)}L` : '—'}</td>
                        <td style={{ textAlign: 'right' }}>{r.amtB ? `₹${(r.amtB / 1e5).toFixed(1)}L` : '—'}</td>
                        <td style={{ textAlign: 'right', color: r.delta > 0 ? 'var(--danger)' : r.delta < 0 ? 'var(--success)' : 'inherit', fontWeight: 600 }}>
                          {r.delta !== 0 ? (r.delta > 0 ? '+' : '') + (r.delta / 1e5).toFixed(1) + 'L' : '—'}
                        </td>
                        <td><span className={`badge ${badge}`}>{r.changeType}</span></td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
