import { useState, useMemo, useEffect } from 'react';
import { computeIndividualMetrics, compositeScore, rag } from '../lib/performance';
import PersonVsPerson from './PersonVsPerson';
import IndividualVsTeam from './IndividualVsTeam';
import YearVsYear from './YearVsYear';
import TimeGranularity from './TimeGranularity';

const MODES = [
  { key: 'individual-vs-team', label: '👥 Individual vs Team' },
  { key: 'person-vs-person', label: '🆚 Person vs Person' },
  { key: 'year-vs-year', label: '📅 Year vs Year' },
  { key: 'time-granularity', label: '🗓️ Time Analysis' },
];

export default function ComparisonModes({ aligned, tasks }) {
  const [mode, setMode] = useState('individual-vs-team');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [empA, setEmpA] = useState('');
  const [empB, setEmpB] = useState('');

  const teams = useMemo(() => [...new Set((tasks || []).map(t => t.team))].filter(Boolean), [tasks]);
  const allEmployees = useMemo(() => [...new Set((tasks || []).map(t => t.employee))].filter(Boolean), [tasks]);

  // Set initial team
  useEffect(() => {
    if (!selectedTeam && teams.length > 0) {
      setSelectedTeam(teams[0]);
    }
  }, [teams, selectedTeam]);

  // Filtered team members based on selected team
  const teamMembers = useMemo(() => {
    if (!selectedTeam) return [];
    return [...new Set(
      (tasks || [])
        .filter(t => t.team === selectedTeam)
        .map(t => t.employee)
    )];
  }, [tasks, selectedTeam]);

  // Auto-select first member when team changes or selected employee is no longer in team
  useEffect(() => {
    if (teamMembers.length > 0 && !teamMembers.includes(selectedEmployee)) {
      setSelectedEmployee(teamMembers[0]);
    }
  }, [teamMembers, selectedEmployee]);

  // Person vs Person defaults
  useEffect(() => {
    if (!empA && allEmployees.length > 0) setEmpA(allEmployees[0]);
    if (!empB && allEmployees.length > 1) setEmpB(allEmployees[1]);
  }, [allEmployees, empA, empB]);

  const personComparison = useMemo(() => {
    if (!tasks || !empA || !empB || empA === empB) return null;
    const mA = computeIndividualMetrics(tasks, empA);
    const mB = computeIndividualMetrics(tasks, empB);
    const sA = compositeScore(mA);
    const sB = compositeScore(mB);
    return {
      employeeA: { ...mA, composite: sA, rag: rag(sA) },
      employeeB: { ...mB, composite: sB, rag: rag(sB) },
      gaps: {
        sla: mA.slaCompliance - mB.slaCompliance,
        completion: mA.taskCompletion - mB.taskCompletion,
        composite: sA - sB,
        avgResolve: (mA.avgResolveHours || 0) - (mB.avgResolveHours || 0),
      },
      winner: sA > sB ? empA : sB > sA ? empB : 'tie',
    };
  }, [tasks, empA, empB]);

  const hasPerfData = tasks && tasks.length > 0;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>🔄 Comparison Modes</h3>
      </div>

      <div className="mode-tabs" style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {MODES.map(m => (
          <button
            key={m.key}
            className={`mode-tab ${mode === m.key ? 'active' : ''}`}
            onClick={() => setMode(m.key)}
            style={{ flex: 1, padding: '10px 16px' }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {!hasPerfData && (
        <div style={{
          padding: 20,
          textAlign: 'center',
          color: 'var(--muted)',
          background: 'var(--bg)',
          borderRadius: 8,
        }}>
          <p style={{ margin: 0 }}>
            📊 No performance data loaded. Upload <code>performance.csv</code> or use the Performance Data card above.
          </p>
        </div>
      )}

      {hasPerfData && mode === 'individual-vs-team' && (
        <div>
          <div className="mode-controls" style={{ marginBottom: 16 }}>
            <div className="control-group">
              <label>Team ({teams.length} available)</label>
              <select
                value={selectedTeam}
                onChange={e => {
                  setSelectedTeam(e.target.value);
                  setSelectedEmployee('');
                }}
              >
                {teams.map(t => <option key={t} value={t}>{t} Team</option>)}
              </select>
            </div>
            <div className="control-group">
              <label>Employee ({teamMembers.length} in team)</label>
              <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)}>
                {teamMembers.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>

          {selectedTeam && selectedEmployee && teamMembers.length > 0 && (
            <IndividualVsTeam
              tasks={tasks}
              employee={selectedEmployee}
              teamName={selectedTeam}
            />
          )}

          {selectedTeam && teamMembers.length === 0 && (
            <p className="muted">No employees in this team.</p>
          )}
        </div>
      )}

      {hasPerfData && mode === 'person-vs-person' && (
        <div>
          <div className="mode-controls" style={{ marginBottom: 16 }}>
            <div className="control-group">
              <label>Employee A</label>
              <select value={empA} onChange={e => setEmpA(e.target.value)}>
                {allEmployees.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div className="control-group">
              <label>Employee B</label>
              <select value={empB} onChange={e => setEmpB(e.target.value)}>
                {allEmployees.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
          {personComparison && <PersonVsPerson comparison={personComparison} />}
        </div>
      )}

      {mode === 'year-vs-year' && (
        <YearVsYear aligned={aligned} />
      )}

      {mode === 'time-granularity' && (
        <TimeGranularity aligned={aligned} />
      )}
    </div>
  );
}
