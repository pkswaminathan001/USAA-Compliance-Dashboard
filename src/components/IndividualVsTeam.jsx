import { useMemo } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip
} from 'recharts';
import { Users, AlertTriangle, Target, Calendar, UserCheck, Trophy, ArrowUp, ArrowDown, Lightbulb } from 'lucide-react';
import { computeIndividualMetrics, computeTeamMetrics, compositeScore, rag } from '../lib/performance';

export default function IndividualVsTeam({ tasks, employee, teamName }) {
  const teamMetrics = useMemo(() => computeTeamMetrics(tasks, teamName), [tasks, teamName]);
  const employeeMetrics = useMemo(() => {
    const m = computeIndividualMetrics(tasks, employee);
    return { ...m, composite: compositeScore(m), rag: rag(compositeScore(m)) };
  }, [tasks, employee]);

  const teamRoster = useMemo(() => {
    return teamMetrics.individuals
      .map(i => ({ ...i, composite: compositeScore(i) }))
      .sort((a, b) => b.composite - a.composite);
  }, [teamMetrics]);

  const employeeRank = useMemo(() => {
    const idx = teamRoster.findIndex(t => t.employee === employee);
    return idx === -1 ? null : idx + 1;
  }, [teamRoster, employee]);

  const teamAvg = teamMetrics.avgScore;
  const gap = employeeMetrics.composite - teamAvg;
  const isStar = gap > 10;
  const isLaggard = gap < -10;

  // ═══ SEVERITY LEVEL (5 tiers) ═══
  const severity = useMemo(() => {
    if (gap > 15) return {
      level: 'STAR PERFORMER',
      short: 'STAR',
      color: '#3fb950',
      bg: 'rgba(63,185,80,0.15)',
      icon: '🌟',
      urgency: 'none',
      message: 'Exceptional performance — consider for leadership or mentoring.',
    };
    if (gap > 0) return {
      level: 'ABOVE AVERAGE',
      short: 'ABOVE AVG',
      color: '#3fb950',
      bg: 'rgba(63,185,80,0.1)',
      icon: '✓',
      urgency: 'low',
      message: 'Solid performance — maintain consistency.',
    };
    if (gap > -10) return {
      level: 'SLIGHTLY BELOW',
      short: 'BELOW AVG',
      color: '#d29922',
      bg: 'rgba(210,153,34,0.1)',
      icon: '⚠',
      urgency: 'medium',
      message: 'Minor gap — identify and address specific weak metrics.',
    };
    if (gap > -25) return {
      level: 'BELOW AVERAGE',
      short: 'BELOW AVG',
      color: '#d29922',
      bg: 'rgba(210,153,34,0.15)',
      icon: '⚠️',
      urgency: 'high',
      message: 'Significant gap — structured improvement plan needed.',
    };
    return {
      level: 'CRITICAL',
      short: 'CRITICAL',
      color: '#f85149',
      bg: 'rgba(248,81,73,0.15)',
      icon: '🔴',
      urgency: 'critical',
      message: 'Severe underperformance — immediate intervention required.',
    };
  }, [gap]);

  // ═══ WEAKNESSES (Root Cause Analysis) ═══
  const weaknesses = useMemo(() => {
    const w = [];
    if (employeeMetrics.slaCompliance < teamMetrics.slaCompliance - 10) {
      w.push({
        metric: 'SLA Compliance',
        yours: `${employeeMetrics.slaCompliance}%`,
        team: `${teamMetrics.slaCompliance}%`,
        delta: employeeMetrics.slaCompliance - teamMetrics.slaCompliance,
        suggestion: employeeMetrics.slaCompliance === 0
          ? 'CRITICAL: No tasks closed within SLA. Immediate training required.'
          : 'Review SLA workflow — likely bottleneck in task prioritization.',
      });
    }
    if (employeeMetrics.taskCompletion < teamMetrics.taskCompletion - 10) {
      w.push({
        metric: 'Task Completion',
        yours: `${employeeMetrics.taskCompletion}%`,
        team: `${teamMetrics.taskCompletion}%`,
        delta: employeeMetrics.taskCompletion - teamMetrics.taskCompletion,
        suggestion: 'Some assigned tasks are pending close. Check for blockers.',
      });
    }
    if ((employeeMetrics.avgResolveHours || 0) > 48) {
      w.push({
        metric: 'Resolution Speed',
        yours: `${employeeMetrics.avgResolveHours}h`,
        team: '48h (est.)',
        delta: 'slower',
        suggestion: 'Average resolve time above 48h. Consider task splitting or peer support.',
      });
    }
    return w;
  }, [employeeMetrics, teamMetrics]);

  // ═══ BEST PEER (Who to shadow/learn from) ═══
  const bestPeer = useMemo(() => {
    if (teamRoster.length < 2) return null;
    const top = teamRoster[0];
    if (top.employee === employee) {
      return teamRoster[1] || null;
    }
    return top;
  }, [teamRoster, employee]);

  // ═══ STRENGTHS (What they're good at) ═══
  const strengths = useMemo(() => {
    const s = [];
    if (employeeMetrics.slaCompliance >= 80) s.push('SLA Compliance');
    if (employeeMetrics.taskCompletion >= 90) s.push('Task Completion');
    if (employeeMetrics.qualityScore >= 90) s.push('Quality Score');
    if ((employeeMetrics.avgResolveHours || 0) < 24) s.push('Fast Resolution');
    return s;
  }, [employeeMetrics]);

  // ═══ RECOMMENDED ACTIONS ═══
  const actions = useMemo(() => {
    const list = [];
    if (severity.urgency === 'critical' || severity.urgency === 'high') {
      list.push({
        timeline: 'This week',
        action: `1:1 meeting with ${employee} to understand blockers`,
        owner: 'Direct manager',
        priority: 'P1',
      });
      if (bestPeer) {
        list.push({
          timeline: 'Next 2 weeks',
          action: `Pair ${employee} with ${bestPeer.employee} (top performer in ${teamName}, score ${bestPeer.composite})`,
          owner: 'Team lead',
          priority: 'P1',
        });
      }
      if (employeeMetrics.slaCompliance < 50) {
        list.push({
          timeline: 'This month',
          action: 'Enroll in SLA workflow training + set 60% SLA target',
          owner: 'L&D team',
          priority: 'P2',
        });
      }
      list.push({
        timeline: '30 days',
        action: 'Re-evaluate — if still below team avg, consider role realignment',
        owner: 'HR + Manager',
        priority: 'P2',
      });
    } else if (severity.urgency === 'medium') {
      list.push({
        timeline: 'This month',
        action: `Review workload distribution — ${employee} may be over-burdened`,
        owner: 'Manager',
        priority: 'P2',
      });
      list.push({
        timeline: 'Next 30 days',
        action: 'Set specific improvement target per weak metric',
        owner: 'Manager + Employee',
        priority: 'P2',
      });
    } else if (severity.urgency === 'low') {
      list.push({
        timeline: 'Next quarter',
        action: 'Maintain consistency — could mentor newer team members',
        owner: 'Manager',
        priority: 'P3',
      });
    }
    return list;
  }, [severity, employee, bestPeer, teamName, employeeMetrics.slaCompliance]);

  const radarData = useMemo(() => [
    { metric: 'SLA',         employee: employeeMetrics.slaCompliance,  team: teamMetrics.slaCompliance },
    { metric: 'Completion',  employee: employeeMetrics.taskCompletion, team: teamMetrics.taskCompletion },
    { metric: 'Quality',     employee: employeeMetrics.qualityScore,   team: 80 },
    { metric: 'Risk Mitig.', employee: employeeMetrics.riskMitigation, team: 80 },
    { metric: 'Speed',       employee: 100 - Math.min(100, employeeMetrics.avgResolveHours || 0), team: 100 - Math.min(100, 48) },
  ], [employeeMetrics, teamMetrics]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ═══════════════════════════════════════════
          HERO CARD with SEVERITY BADGE
          ═══════════════════════════════════════════ */}
      <div style={{
        background: `linear-gradient(135deg, ${severity.bg}, transparent)`,
        border: `2px solid ${severity.color}`,
        borderRadius: 12,
        padding: 24,
        display: 'grid',
        gridTemplateColumns: '200px 1fr',
        gap: 24,
        alignItems: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 120, height: 120, borderRadius: '50%',
            background: 'var(--card)',
            border: `4px solid ${severity.color}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto',
            boxShadow: `0 0 20px ${severity.color}40`,
          }}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>#{employeeRank}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>of {teamRoster.length}</div>
          </div>
          <div style={{ marginTop: 12, fontSize: 14, fontWeight: 600 }}>{employee}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{teamName} Team</div>
        </div>

        <div>
          {/* ═══ SEVERITY BADGE ═══ */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            background: severity.bg,
            border: `1px solid ${severity.color}`,
            color: severity.color,
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 12,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}>
            <span>{severity.icon}</span>
            <span>{severity.level}</span>
          </div>

          <h2 style={{ margin: '0 0 12px 0', fontSize: 18 }}>
            {severity.message}
          </h2>
          <p style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            {employee} is ranked <b>#{employeeRank} of {teamRoster.length}</b> in the {teamName} team, 
            scoring <b>{gap > 0 ? '+' : ''}{gap} points</b> {gap > 0 ? 'above' : 'below'} the team average of <b>{teamAvg}</b>.
          </p>

          <div style={{ display: 'flex', gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}>Your Score</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: severity.color }}>{employeeMetrics.composite}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}>Team Average</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{teamAvg}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}>Difference</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: gap > 0 ? 'var(--success)' : 'var(--danger)' }}>
                {gap > 0 ? '+' : ''}{gap}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          STRENGTHS + BEST PEER (2 COLUMN)
          ═══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Strengths */}
        {strengths.length > 0 && (
          <div style={{
            background: 'var(--card)',
            border: '1px solid var(--success)',
            borderLeft: '4px solid var(--success)',
            borderRadius: 8,
            padding: 16,
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              ✓ Strengths
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {strengths.map(s => (
                <span key={s} style={{
                  padding: '4px 10px',
                  background: 'rgba(63,185,80,0.15)',
                  color: 'var(--success)',
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 600,
                }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ═══ BEST PEER SUGGESTION ═══ */}
        {bestPeer && (
          <div style={{
            background: 'var(--card)',
            border: '1px solid var(--primary)',
            borderLeft: '4px solid var(--primary)',
            borderRadius: 8,
            padding: 16,
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              🎯 Best Peer to Learn From
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'var(--success)', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, flexShrink: 0,
              }}>
                {bestPeer.employee.split(' ').map(n => n[0]).join('')}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{bestPeer.employee}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  Score: {bestPeer.composite} · SLA: {bestPeer.slaCompliance}% · {bestPeer.total} tasks
                </div>
                <div style={{
                  marginTop: 6,
                  fontSize: 11,
                  color: 'var(--primary)',
                  fontWeight: 600,
                }}>
                  → Pair for 2 weeks to learn their workflow
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          ROOT CAUSE ANALYSIS
          ═══════════════════════════════════════════ */}
      {weaknesses.length > 0 && (
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          padding: 16,
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
            <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Root Cause Analysis
          </h3>
          {weaknesses.map((w, i) => (
            <div key={i} style={{
              padding: 12,
              borderLeft: '3px solid var(--danger)',
              background: 'rgba(248,81,73,0.05)',
              borderRadius: 4,
              marginBottom: i < weaknesses.length - 1 ? 8 : 0,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <b style={{ fontSize: 13 }}>{w.metric}</b>
                <span style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 600 }}>
                  {w.yours} vs {w.team} team
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
                {w.suggestion}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ═══════════════════════════════════════════
          RADAR + LEADERBOARD (2 COLUMN)
          ═══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>Skill Profile vs Team Avg</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData} outerRadius="70%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="metric" stroke="var(--muted)" fontSize={10} />
              <PolarRadiusAxis stroke="var(--muted)" angle={90} domain={[0, 100]} />
              <Radar name={employee} dataKey="employee" stroke="#58a6ff" fill="#58a6ff" fillOpacity={0.4} />
              <Radar name={`${teamName} Avg`} dataKey="team" stroke="#a371f7" fill="#a371f7" fillOpacity={0.1} strokeDasharray="5 5" />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase' }}>
            <Users size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            {teamName} Team Leaderboard
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {teamRoster.map((member, i) => {
              const isCurrent = member.employee === employee;
              const memberRag = rag(member.composite);
              return (
                <div key={member.employee} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '8px 12px', borderRadius: 6,
                  background: isCurrent ? 'rgba(88,166,255,0.1)' : 'transparent',
                  border: isCurrent ? '1px solid var(--primary)' : '1px solid transparent',
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? '#cd7f32' : 'var(--border)',
                    color: i < 3 ? '#000' : 'var(--text)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: isCurrent ? 700 : 400 }}>
                    {member.employee} {isCurrent && <span style={{ fontSize: 10, color: 'var(--primary)' }}>(you)</span>}
                  </div>
                  <div style={{ flex: 2, height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{
                      width: `${member.composite}%`, height: '100%',
                      background: memberRag === 'green' ? 'var(--success)' : memberRag === 'red' ? 'var(--danger)' : 'var(--warning)',
                    }} />
                  </div>
                  <div style={{ width: 40, textAlign: 'right', fontSize: 12, fontWeight: 600 }}>
                    {member.composite}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          RECOMMENDED ACTIONS
          ═══════════════════════════════════════════ */}
      {actions.length > 0 && (
        <div style={{
          background: 'rgba(88,166,255,0.08)',
          borderLeft: '3px solid var(--primary)',
          borderRadius: 6,
          padding: 16,
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            <Target size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Recommended Actions ({severity.urgency === 'critical' ? '🚨 URGENT' : severity.urgency === 'high' ? '⚠️ HIGH' : 'NORMAL'})
          </h3>
          {actions.map((a, i) => (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '110px 70px 1fr 100px',
              gap: 12,
              padding: 10,
              borderBottom: i < actions.length - 1 ? '1px solid var(--border)' : 'none',
              fontSize: 12,
              alignItems: 'center',
            }}>
              <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 11 }}>
                <Calendar size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                {a.timeline}
              </div>
              <div style={{
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 700,
                textAlign: 'center',
                background: a.priority === 'P1' ? 'rgba(248,81,73,0.15)' : a.priority === 'P2' ? 'rgba(210,153,34,0.15)' : 'rgba(88,166,255,0.15)',
                color: a.priority === 'P1' ? 'var(--danger)' : a.priority === 'P2' ? 'var(--warning)' : 'var(--primary)',
              }}>
                {a.priority}
              </div>
              <div>{a.action}</div>
              <div style={{ color: 'var(--muted)', textAlign: 'right', fontSize: 11 }}>
                <UserCheck size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                {a.owner}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
