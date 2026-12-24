// Merge all sentences from the same control + year into a single finding
// This kills the "22 false Missing" problem

export function mergeSentencesByControl(records) {
  const groups = new Map();
  for (const r of records) {
    const key = `${r.year}::${r.control}`;
    if (!groups.has(key)) {
      groups.set(key, {
        ...r,
        summaries: [r.summary],
        amounts: [...r.amounts],
        count: 1,
      });
    } else {
      const g = groups.get(key);
      g.summaries.push(r.summary);
      g.amounts.push(...r.amounts);
      g.count += 1;
      g.amount = Math.max(g.amount, r.amount);
      // Keep highest severity
      const SEV_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1, Unknown: 0 };
      if (SEV_RANK[r.severity] > SEV_RANK[g.severity]) g.severity = r.severity;
    }
  }
  return Array.from(groups.values()).map(g => ({
    ...g,
    summary: g.summaries.join(' '),
    amounts: g.amounts.filter((v, i, arr) => arr.indexOf(v) === i), // dedupe
  }));
}
