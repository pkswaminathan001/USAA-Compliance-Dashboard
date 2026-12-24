import { X } from 'lucide-react';

const FILTERS = [
  { key: 'all',           label: 'All',           color: '#64748b' },
  { key: 'Escalated',     label: 'Escalated',     color: '#ef4444' },
  { key: 'New in Year 3', label: 'New in Y3',     color: '#f59e0b' },
  { key: 'Resolved',      label: 'Resolved',      color: '#10b981' },
  { key: 'Consistent',    label: 'Consistent',    color: '#3b82f6' },
];

export default function FilterChips({ value, onChange, counts }) {
  const c = counts || {};
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '12px 0' }}>
      <span style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, marginRight: 4 }}>
        Filter
      </span>
      {FILTERS.map(f => {
        const active = value === f.key || (f.key === 'all' && !value);
        const n = f.key === 'all'
          ? Object.values(c).reduce((s, v) => s + v, 0)
          : (c[f.key] || 0);
        return (
          <button
            key={f.key}
            onClick={() => onChange(f.key === 'all' ? null : f.key)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 11px', borderRadius: 999,
              background: active ? f.color : 'rgba(148,163,184,0.08)',
              border: active ? `1px solid ${f.color}` : '1px solid rgba(148,163,184,0.2)',
              color: active ? '#fff' : '#cbd5e1',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {f.label}
            <span style={{
              background: active ? 'rgba(255,255,255,0.25)' : 'rgba(148,163,184,0.15)',
              padding: '1px 6px', borderRadius: 999, fontSize: 10,
            }}>
              {n}
            </span>
            {active && f.key !== 'all' && <X size={11} />}
          </button>
        );
      })}
    </div>
  );
}
