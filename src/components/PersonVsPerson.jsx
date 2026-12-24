import { useMemo } from 'react';

export default function PersonVsPerson({ tasks = [] }) {
  const employees = useMemo(() => [...new Set(tasks.map(t => t.employee))].filter(Boolean), [tasks]);

  if (!employees.length) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h3>Person vs Person Comparison</h3>
        <p className="muted">Upload performance data to compare individuals.</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <h3>Person vs Person Comparison</h3>
      <p className="muted">Select two employees to compare their metrics.</p>
      <div style={{ marginTop: 16, padding: 16, background: 'rgba(88,166,255,0.1)', borderRadius: 8, fontSize: 13 }}>
        <b>Available Employees:</b> {employees.slice(0, 5).join(', ')} {employees.length > 5 ? '...' : ''}
      </div>
    </div>
  );
}
