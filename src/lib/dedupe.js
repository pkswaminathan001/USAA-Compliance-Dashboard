export function flagDuplicates(records) {
  const seen = new Map();
  const out = records.map(r => ({ ...r, duplicateOf: null }));
  for (const r of out) {
    const key = `${r.year}::${r.filename}::${r.control}::${r.summary.slice(0, 60)}::${r.amount}`;
    if (seen.has(key)) r.duplicateOf = seen.get(key);
    else seen.set(key, r.id);
  }
  return out;
}
