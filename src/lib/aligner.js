export function alignYears(records) {
  const byControl = new Map();
  for (const r of records) {
    if (!byControl.has(r.control)) byControl.set(r.control, []);
    byControl.get(r.control).push(r);
  }

  const yearSet = new Set();
  for (const r of records) if (r.year) yearSet.add(r.year);
  const years = [...yearSet].sort((a, b) => {
    const na = parseInt(String(a).replace(/\D/g, "")) || 0;
    const nb = parseInt(String(b).replace(/\D/g, "")) || 0;
    return na - nb;
  });
  const lastYear = years[years.length - 1] || "Year 3";

  const result = [];
  for (const [control, recs] of byControl.entries()) {
    const byYear = {};
    for (const r of recs) {
      const y = r.year || "Unknown";
      if (!byYear[y]) byYear[y] = [];
      byYear[y].push(r);
    }

    const amounts = {};
    const severities = {};
    const sevOrder = { Critical: 4, High: 3, Medium: 2, Low: 1, Unknown: 0 };
    for (const y of years) {
      const rs = byYear[y] || [];
      amounts[y] = rs.reduce((s, r) => s + (r.amount || 0), 0);
      severities[y] = rs.reduce(
        (worst, r) => ((sevOrder[r.severity] || 0) > (sevOrder[worst] || 0) ? r.severity : worst),
        "Unknown"
      );
    }

    const present = years.filter((y) => byYear[y] && byYear[y].length > 0);
    const firstAmt = amounts[present[0]] || 0;
    const lastAmt = amounts[present[present.length - 1]] || 0;
    const inLastGlobal = byYear[lastYear] && byYear[lastYear].length > 0;

    const rank = { Critical: 4, High: 3, Medium: 2, Low: 1, Unknown: 0 };
    const firstSev = rank[severities[present[0]]] || 0;
    const lastSev = rank[severities[present[present.length - 1]]] || 0;
    const resolvedText = recs.some(
      (r) => r.year === lastYear &&
        /(resolved|closed|remediat|rectified|completed successfully)/i.test(
          `${r.summary || ""} ${r.text || ""} ${r.finding || ""}`
        )
    );

    let trend = "Consistent";
    let trendDetail = "";
    if (years.length < 2) {
      trend = "Consistent";
      trendDetail = "Only one year available";
    } else if (present.length === 1 && present[0] === lastYear) {
      trend = `New in ${lastYear}`;
      trendDetail = `First appearance in ${lastYear}`;
    } else if (!inLastGlobal) {
      trend = "Not in later years";
      trendDetail = `No match in ${lastYear} - check extraction; not proof of resolution`;
    } else if (resolvedText && lastAmt <= firstAmt) {
      trend = "Resolved";
      trendDetail = "Marked resolved in latest year";
    } else if (lastAmt > firstAmt * 1.2 || lastSev > firstSev) {
      const pct = firstAmt > 0 ? Math.round(((lastAmt - firstAmt) / firstAmt) * 100) : null;
      trend = "Escalated";
      trendDetail = pct ? `Exposure grew ${pct}%` : "Severity or exposure increased";
    } else if (lastAmt < firstAmt * 0.8) {
      trend = "Improved";
      trendDetail = "Exposure reduced";
    } else {
      trend = "Consistent";
      trendDetail = "Stable";
    }

    result.push({
      pageY1: (byYear[years[0]]?.find(x => x.page)?.page) || "—",
      pageY2: (byYear[years[1]]?.find(x => x.page)?.page) || "—",
      pageY3: (byYear[years[2]]?.find(x => x.page)?.page) || "—",
      control, trend, trendDetail, confidence: recs.length >= 3 ? "High" : "Medium",
      amounts, severities, years,
      amountY1: amounts[years[0]] || 0,
      amountY2: amounts[years[1]] || 0,
      amountY3: amounts[years[2]] || 0,
      records: recs,
    });
  }
  return result.sort((a, b) => {
    const pa = Math.max(...Object.values(a.amounts), 0);
    const pb = Math.max(...Object.values(b.amounts), 0);
    return pb - pa;
  });
}
