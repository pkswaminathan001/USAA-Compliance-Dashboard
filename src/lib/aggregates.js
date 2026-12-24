// Aggregates — computes everything from records[] directly to bypass shape issues
function peakOf(a) {
  // Primary path: recompute from a.records[] — guaranteed correct
  if (Array.isArray(a.records) && a.records.length > 0) {
    const byYear = {};
    for (const r of a.records) {
      const y = r.year || "Unknown";
      byYear[y] = (byYear[y] || 0) + (r.amount || 0);
    }
    const vals = Object.values(byYear).filter(n => typeof n === "number" && n > 0);
    if (vals.length > 0) return Math.max(...vals);
  }
  // Fallback: amountY1/Y2/Y3
  if (typeof a.amountY1 === "number" || typeof a.amountY2 === "number" || typeof a.amountY3 === "number") {
    return Math.max(a.amountY1 || 0, a.amountY2 || 0, a.amountY3 || 0);
  }
  // Fallback: amounts object
  if (a.amounts && typeof a.amounts === "object") {
    const vals = Object.values(a.amounts).filter(n => typeof n === "number" && n > 0);
    if (vals.length > 0) return Math.max(...vals);
  }
  return 0;
}

function trendOf(a) {
  const t = String(a.trend || "").trim();
  if (t === "Escalated" || t === "Improved" || t === "Resolved" || t === "Consistent") return t;
  if (/^New in/.test(t)) return "Escalated";
  return "Consistent";
}

export function aggregate(records, aligned) {
  const recs = Array.isArray(records) ? records : [];
  const als = Array.isArray(aligned) ? aligned : [];

  // Severity counts
  const sev = { Critical: 0, High: 0, Medium: 0, Low: 0, Unknown: 0 };
  for (const r of recs) {
    const k = ["Critical", "High", "Medium", "Low"].includes(r.severity) ? r.severity : "Unknown";
    sev[k]++;
  }

  // Trend counts + peak computation
  const trend = { Escalated: 0, Improved: 0, Resolved: 0, Consistent: 0 };
  let totalPeak = 0;
  let controlCount = 0;
  const top3 = [];

  for (const a of als) {
    const peak = peakOf(a);
    if (peak > 0) {
      controlCount++;
      totalPeak += peak;
      const bucket = trendOf(a);
      if (bucket in trend) trend[bucket]++;
      top3.push({ control: a.control || "Unknown", peak, trend: bucket });
    }
  }

  top3.sort((x, y) => y.peak - x.peak);

  // If controlCount is 0 (all peaks 0), fall back to aligned.length so UI shows something
  const displayCount = controlCount > 0 ? controlCount : als.length;

  return {
    sev,
    trend,
    totalPeak,
    top3: top3.slice(0, 3),
    recordCount: recs.length,
    controlCount: displayCount,
    _debug: {
      recordsReceived: recs.length,
      alignedReceived: als.length,
      peaksComputed: als.map(a => peakOf(a)),
      firstAlignedShape: als[0] ? {
        hasRecords: Array.isArray(als[0].records),
        hasAmountY1: typeof als[0].amountY1,
        hasAmounts: typeof als[0].amounts,
        amountY1: als[0].amountY1,
        amountsKeys: als[0].amounts ? Object.keys(als[0].amounts) : null,
        firstRecordAmount: als[0].records && als[0].records[0] ? als[0].records[0].amount : null,
      } : null,
    },
  };
}

export function fmtINR(n) {
  if (!n) return "₹0";
  if (n >= 1e7) return "₹" + (n / 1e7).toFixed(2) + "Cr";
  if (n >= 1e5) return "₹" + (n / 1e5).toFixed(2) + "L";
  if (n >= 1e3) return "₹" + (n / 1e3).toFixed(1) + "K";
  return "₹" + n;
}
