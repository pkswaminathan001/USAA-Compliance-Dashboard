import { useMemo } from 'react';
import { AlertCircle, TrendingUp, FileX, Info } from 'lucide-react';

const money = n => n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` :
                    n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} L` :
                    n >= 1e3 ? `₹${(n / 1e3).toFixed(1)} K` :
                    `₹${n || 0}`;

export default function ExecutiveSummary({ aligned, financials, kpis }) {
  const insights = useMemo(() => {
    const items = [];

    // Insight 1: Penalty trend
    const penaltyA = financials?.penalty?.y1 || 0;
    const penaltyB = financials?.penalty?.y3 || 0;
    if (penaltyB > penaltyA && penaltyA > 0) {
      const growth = Math.round(((penaltyB - penaltyA) / penaltyA) * 100);
      items.push({
        icon: TrendingUp,
        type: 'danger',
        text: `Penalty exposure grew ${growth}% in 3 years (${money(penaltyA)} → ${money(penaltyB)})`,
      });
    } else if (penaltyA > 0 && penaltyB === 0) {
      items.push({
        icon: TrendingUp,
        type: 'success',
        text: `Penalty exposure eliminated in Year 3 (${money(penaltyA)} → ₹0)`,
      });
    }

    // Insight 2: New risks
    if (kpis?.newRisks > 0) {
      items.push({
        icon: AlertCircle,
        type: 'warning',
        text: `${kpis.newRisks} new compliance risks emerged in Year 3`,
      });
    }

    // Insight 3: Missing items
    if (kpis?.absent > 0) {
      items.push({
        icon: FileX,
        type: 'warning',
        text: `${kpis.absent} items from Year 1/2 lack closure evidence`,
      });
    }

    // Insight 4: Escalations
    const escalations = aligned.filter(r => r.trend === 'Worsened' || r.severityY3 === 'Critical').length;
    if (escalations > 0) {
      items.push({
        icon: AlertCircle,
        type: 'danger',
        text: `${escalations} items require board-level attention`,
      });
    }

    return items;
  }, [aligned, financials, kpis]);


  const narrative = useMemo(() => {
    if (!financials || !kpis) return "Loading analysis...";
    const penA = financials.penalty?.y1 || 0;
    const penB = financials.penalty?.y3 || 0;
    const growth = penA > 0 ? Math.round(((penB - penA) / penA) * 100) : (penB > 0 ? 100 : 0);
    
    let text = `During this 3-year audit period, total financial exposure `;
    if (growth > 0) text += `increased by ${growth}% (from ₹${(penA/1e5).toFixed(1)}L to ₹${(penB/1e5).toFixed(1)}L). `;
    else if (penB === 0) text += `was completely mitigated. `;
    else text += `remained stable. `;
    
    if (kpis.newRisks > 0) text += `We identified ${kpis.newRisks} emerging risks in Year 3. `;
    if (kpis.absent > 0) text += `However, ${kpis.absent} items from prior years lack documented closure evidence. `;
    
    if (growth > 100) text += `Immediate board-level intervention is required to prevent further regulatory penalties.`;
    else if (growth > 20) text += `Management should prioritize remediation to control the escalating trend.`;
    else text += `The overall compliance posture remains stable, but continuous monitoring is advised.`;
    
    return text;
  }, [financials, kpis]);

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
      }}>
        <h3 style={{ margin: 0, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          📋 Executive Summary
        </h3>
        <span className="badge neutral" style={{ fontSize: 10 }}>
          Auto-generated · {new Date().toLocaleDateString()}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {insights.map((insight, i) => {
          const Icon = insight.icon;
          const color = insight.type === 'danger' ? 'var(--danger)' :
                        insight.type === 'warning' ? 'var(--warning)' :
                        insight.type === 'success' ? 'var(--success)' : 'var(--primary)';
          const bg = insight.type === 'danger' ? 'rgba(248,81,73,0.08)' :
                     insight.type === 'warning' ? 'rgba(210,153,34,0.08)' :
                     insight.type === 'success' ? 'rgba(63,185,80,0.08)' : 'rgba(88,166,255,0.08)';
          return (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              background: bg,
              borderLeft: `3px solid ${color}`,
              borderRadius: 6,
              fontSize: 13,
            }}>
              <Icon size={16} style={{ color, flexShrink: 0 }} />
              <span>{insight.text}</span>
            </div>
          );
        })}

        {insights.length === 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            color: 'var(--muted)',
            fontSize: 13,
          }}>
            <Info size={16} />
            <span>No material findings to summarize. Upload data to see insights.</span>
          </div>
        )}
      </div>
    </div>
  );
}
