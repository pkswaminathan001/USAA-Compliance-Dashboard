import { useMemo, useState } from "react";
import ResultsTable from "./ResultsTable";
import ChartsPanel from "./ChartsPanel";
import SLAWidget from "./SLAWidget";
import PerformancePanel from "./PerformancePanel";
import DrillDownModal from "./DrillDownModal";
import ErrorBoundary from "./ErrorBoundary";
import * as XLSX from "xlsx";
import KPICards from "./KPICards";
import Donut from "./Donut";
import { aggregate } from "../lib/aggregates";
import ResultsFilters from "./ResultsFilters";
import ExportBar from "./ExportBar";

export default function ResultsStep({ aligned = [], records = [], perfData = null }) {
  const agg = useMemo(() => aggregate(records || [], aligned || []), [records, aligned]);

  const [drillRecord, setDrillRecord] = useState(null);
  const [severityFilter, setSeverityFilter] = useState([]);
  const [trendFilter, setTrendFilter] = useState(null);
  const [activeCharts, setActiveCharts] = useState(["trend", "severity", "top", "distribution", "growth"]);
  const [dismissed, setDismissed] = useState([]);

  const safeAligned = useMemo(() => {
    const als = Array.isArray(aligned) ? aligned : [];

    // Derive year totals from r.records[] — the ground truth that survives every pipeline stage
    return als.map((r) => {
      const recs = Array.isArray(r.records) ? r.records : [];
      const byYear = {};
      for (const rec of recs) {
        const y = rec.year || "Unknown";
        byYear[y] = (byYear[y] || 0) + (rec.amount || 0);
      }
      const yearKeys = Object.keys(byYear).sort((a, b) => {
        const na = parseInt(String(a).replace(/\D/g, "")) || 0;
        const nb = parseInt(String(b).replace(/\D/g, "")) || 0;
        return na - nb;
      });
      // Fallback chain: prefer byYear sums, then r.amountY1/2/3, then r.amounts{}
      const pick = (idx, field) => {
        if (yearKeys[idx] && byYear[yearKeys[idx]] !== undefined) return byYear[yearKeys[idx]];
        if (typeof r[field] === "number") return r[field];
        if (r.amounts && yearKeys[idx]) return Number(r.amounts[yearKeys[idx]]) || 0;
        return 0;
      };
      const y1 = pick(0, "amountY1");
      const y2 = pick(1, "amountY2");
      const y3 = pick(2, "amountY3");
      return {
        ...r,
        amountY1: y1,
        amountY2: y2,
        amountY3: y3,
        amounts: r.amounts && typeof r.amounts === "object" ? r.amounts : Object.fromEntries(
          yearKeys.map((y, i) => [y, i === 0 ? y1 : i === 1 ? y2 : i === 2 ? y3 : byYear[y] || 0])
        ),
        severityY1: r.severities && yearKeys[0] ? (r.severities[yearKeys[0]] || "None") : "None",
        severityY2: r.severities && yearKeys[1] ? (r.severities[yearKeys[1]] || "None") : "None",
        severityY3: r.severities && yearKeys[2] ? (r.severities[yearKeys[2]] || "None") : "None",
      };
    });
  }, [aligned]);

  const kpis = useMemo(() => {
    const totalChanges = safeAligned.filter(r => r.trend !== "Consistent").length;
    const newRisks     = safeAligned.filter(r => r.trend === "New in Year 3").length;
    const missing      = safeAligned.filter(r => r.trend === "Resolved").length;
    const delta        = safeAligned.reduce((s, r) => s + (r.amountY3 - r.amountY1), 0);
    const totalPeak    = safeAligned.reduce((s, r) => s + Math.max(r.amountY1, r.amountY2, r.amountY3), 0);
    const criticalEsc  = safeAligned.filter(r => r.trend === "Escalated" && r.severityY3 === "Critical").length;
    return { totalChanges, newRisks, missing, delta, totalPeak, criticalEsc };
  }, [safeAligned]);

  const derivedSLA = useMemo(() => {
    if (safeAligned.length === 0) return null;
    const total = safeAligned.length;
    let breached = 0;
    safeAligned.forEach(r => {
      if (r.amountY3 > 1000000 || r.severityY3 === "Critical") breached++;
    });
    return { total, breached, rate: Math.round(((total - breached) / total) * 100) };
  }, [safeAligned]);

  const summaryText = useMemo(() => {
    if (safeAligned.length === 0) return "Upload files to generate executive summary.";
    const esc = safeAligned.filter(r => r.trend === "Escalated").length;
    const newR = safeAligned.filter(r => r.trend === "New in Year 3").length;
    const sorted = [...safeAligned].sort((a,b) => Math.max(b.amountY1,b.amountY2,b.amountY3) - Math.max(a.amountY1,a.amountY2,a.amountY3));
    const top = sorted[0];
    const total = safeAligned.reduce((s,r) => s + Math.max(r.amountY1,r.amountY2,r.amountY3), 0);
    let txt = "";
    if (esc > 0) txt += `${esc} escalated. `;
    if (newR > 0) txt += `${newR} new. `;
    if (top) {
      const maxAmt = Math.max(top.amountY1, top.amountY2, top.amountY3);
      txt += `Highest exposure: ${top.control} (₹${maxAmt.toLocaleString("en-IN")}). `;
    }
    txt += `Total Peak Exposure: ₹${total.toLocaleString("en-IN")}.`;
    return txt;
  }, [safeAligned]);

  const filtered = useMemo(() => {
    let res = safeAligned;
    if (trendFilter) res = res.filter(r => r.trend === trendFilter);
    if (severityFilter.length > 0) {
      res = res.filter(r => severityFilter.includes(r.severityY3) || severityFilter.includes(r.severityY2) || severityFilter.includes(r.severityY1));
    }
    return res;
  }, [safeAligned, trendFilter, severityFilter]);

  const statuses = ["All", "Escalated", "New in Year 3", "Resolved", "Consistent", "Improved"];
  const severities = ["Critical", "High", "Medium", "Low"];
  const chartsList = [
    { id: "trend", label: "Trend" }, { id: "severity", label: "Severity" }, { id: "top", label: "Top 5" },
    { id: "distribution", label: "Dist." }, { id: "growth", label: "Growth" },
  ];

  const toggleChart = (id) => setActiveCharts(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  const toggleSeverity = (s) => setSeverityFilter(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(safeAligned.map(r => ({
      Control: r.control, Trend: r.trend,
      "Year 1 (₹)": r.amountY1, "Year 2 (₹)": r.amountY2, "Year 3 (₹)": r.amountY3,
      "YoY %": r.amountY1 > 0 ? (((r.amountY3 - r.amountY1) / r.amountY1) * 100).toFixed(1) + "%" : "—",
      "Severity Y3": r.severityY3
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Compliance Report");
    XLSX.writeFile(wb, "Compliance_Report.xlsx");
  };

  const handlePrint = () => window.print();


  const aiNarrative = useMemo(() => {
    if (safeAligned.length === 0) return null;
    const esc = safeAligned.filter(r => r.trend === "Escalated");
    const newR = safeAligned.filter(r => r.trend === "New in Year 3");
    const resolved = safeAligned.filter(r => r.trend === "Resolved");
    const critical = safeAligned.filter(r => r.severityY3 === "Critical");
    const top = [...safeAligned].sort((a,b) => Math.max(b.amountY1,b.amountY2,b.amountY3) - Math.max(a.amountY1,a.amountY2,a.amountY3))[0];
    const lines = [];
    if (critical.length > 0) lines.push(critical.length + " control(s) rated Critical — require immediate remediation.");
    if (esc.length > 0) lines.push(esc.length + " control(s) escalated year-over-year, indicating deteriorating posture.");
    if (newR.length > 0) lines.push(newR.length + " new risk(s) identified in Year 3 that were absent before.");
    if (resolved.length > 0) lines.push(resolved.length + " control(s) successfully resolved — good remediation velocity.");
    if (top) {
      const maxAmt = Math.max(top.amountY1, top.amountY2, top.amountY3);
      lines.push("Priority focus: " + top.control + " at ₹" + maxAmt.toLocaleString("en-IN") + " exposure.");
    }
    return lines;
  }, [safeAligned]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", minWidth: 0 }}>
      <ExportBar records={records || []} aligned={aligned || []} />
      <ResultsFilters records={records || []} aligned={aligned || []} />
      <KPICards agg={agg} />
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginBottom: 20, padding: 16, background: "#f8fafc", borderRadius: 10 }}>
        <Donut title="Severity Mix (records)" data={agg.sev} />
        <Donut title="Trend Mix (controls)" data={agg.trend} />
      </div>


      {/* Alert banner for critical escalations */}
      {kpis.criticalEsc > 0 && (
        <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid var(--danger)", color: "var(--danger)", padding: "12px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700 }}>
          🚨 ALERT: {kpis.criticalEsc} Critical control(s) escalated in Year 3. Immediate action required.
        </div>
      )}

      {/* Summary + Export */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 13, color: "var(--text)", background: "rgba(59,130,246,0.1)", border: "1px solid var(--accent)", padding: "12px 16px", borderRadius: 8, flex: 1 }}>
          <strong>Summary:</strong> {summaryText}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handlePrint} style={{ background: "var(--panel-2)", color: "var(--text)", border: "1px solid var(--border)", padding: "12px 16px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}>🖨 Print</button>
          <button className="btn-excel" onClick={handleExport} style={{ background: "var(--success)", color: "#ffffff", border: "none", padding: "12px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}>⬇ Excel</button>
        </div>
      </div>

      {aiNarrative && aiNarrative.length > 0 && (
        <div style={{ background: "rgba(139,92,246,0.08)", border: "1px solid var(--violet)", borderRadius: 8, padding: 14, fontSize: 12 }}>
          <div style={{ fontWeight: 800, color: "var(--violet)", marginBottom: 8, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>🔍 AI Insights</div>
          {aiNarrative.map((line, i) => (
            <div key={i} style={{ color: "var(--text)", lineHeight: 1.6 }}>• {line}</div>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {[
          { label: "Changes", val: kpis.totalChanges, color: "var(--text)" },
          { label: "New Risks", val: kpis.newRisks, color: "var(--warn)" },
          { label: "Resolved", val: kpis.missing, color: "var(--success)" },
          { label: "Exposure Δ", val: `₹${Math.abs(kpis.delta).toLocaleString("en-IN")}`, color: kpis.delta > 0 ? "var(--danger)" : "var(--success)" }
        ].map((k, i) => (
          <div key={i} style={{ background: "var(--panel)", border: "1px solid var(--border)", padding: 16, borderRadius: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase" }}>{k.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: k.color }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Filters + Chart selectors */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {statuses.map(s => (
            <button key={s} onClick={() => setTrendFilter(s === "All" ? null : s)} style={{ background: (trendFilter === s || (s === "All" && !trendFilter)) ? "var(--accent)" : "var(--panel)", border: "1px solid var(--border)", color: (trendFilter === s || (s === "All" && !trendFilter)) ? "#fff" : "var(--muted)", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
              {s}
            </button>
          ))}
          <div style={{ width: 1, background: "var(--border)", margin: "0 4px" }} />
          {severities.map(s => (
            <button key={s} onClick={() => toggleSeverity(s)} style={{ background: severityFilter.includes(s) ? "var(--panel-2)" : "transparent", border: "1px solid var(--border)", color: severityFilter.includes(s) ? "var(--text)" : "var(--muted)", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
              {severityFilter.includes(s) ? "✓ " : ""}{s}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center", background: "var(--panel-2)", padding: "4px 8px", borderRadius: 8 }}>
          {chartsList.map(c => (
            <button key={c.id} onClick={() => toggleChart(c.id)} style={{ background: activeCharts.includes(c.id) ? "var(--accent)" : "transparent", color: activeCharts.includes(c.id) ? "#fff" : "var(--muted)", border: "none", padding: "4px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dismissed controls notice */}
      {dismissed.length > 0 && (
        <div className="kpi-card-box">
          <span>{dismissed.length} control(s) dismissed as false positives: {dismissed.join(", ")}</span>
          <button onClick={() => setDismissed([])} style={{ background: "transparent", border: "1px solid var(--accent)", color: "var(--accent)", padding: "4px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Restore all</button>
        </div>
      )}

      <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: "0 20px 20px 20px", overflowX: "auto", width: "100%", minWidth: 0 }}>
        <ErrorBoundary>
          <ResultsTable
            aligned={filtered}
            onRowClick={setDrillRecord}
            onDismiss={(control) => setDismissed(d => [...d, control])}
          />
        </ErrorBoundary>
      </div>

      <ErrorBoundary>
        <ChartsPanel aligned={safeAligned} activeCharts={activeCharts} onDrill={setDrillRecord} />
      </ErrorBoundary>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <ErrorBoundary><SLAWidget derived={derivedSLA} /></ErrorBoundary>
        <ErrorBoundary><PerformancePanel tasks={perfData?.tasks || []} /></ErrorBoundary>
      </div>

      <DrillDownModal record={drillRecord} onClose={() => setDrillRecord(null)} />
    </div>
  );
}
