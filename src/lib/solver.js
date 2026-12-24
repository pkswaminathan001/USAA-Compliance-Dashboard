const RULES = [
  { when: r => r.trend === 'Worsened' && r.amountY3 > 1_00_00_000,
    say: r => `🚨 ESCALATE: "${r.control}" worsened to ₹${r.amountY3.toLocaleString('en-IN')} in Year 3. Assign to CFO + Legal within 7 days.` },
  { when: r => r.trend === 'New in Year 3' && (r.severityY3 === 'Critical' || r.severityY3 === 'High'),
    say: r => `⚠️ NEW HIGH-RISK: "${r.control}" first appeared in Year 3 (page ${r.pageY3}). Open a CAPA ticket.` },
  { when: r => r.trend === 'Missing from Year 3',
    say: r => `⚠️ NO CLOSURE EVIDENCE: "${r.control}" not found in Y3. Absence ≠ Resolution. Request management representation letter.` },
  { when: r => r.amountY3 === 0 && r.amountY1 > 0,
    say: r => `📉 REVIEW: "${r.control}" dropped to ₹0 in Year 3 — verify this is real, not a reporting omission.` },
  { when: r => r.severityY3 === 'Critical',
    say: r => `🔴 CRITICAL: "${r.control}" is Critical in Year 3 (page ${r.pageY3}). Board escalation required.` },
];
export function solve(row) {
  const out = [];
  for (const rule of RULES) if (rule.when(row)) out.push(rule.say(row));
  return out;
}
export function solveAll(rows) {
  return rows.map(r => ({ row: r, suggestions: solve(r) })).filter(x => x.suggestions.length);
}
