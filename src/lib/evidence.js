// Enterprise-grade evidence formatting (Google/AWS style)
export function formatEvidence(filename, page) {
  if (!filename || filename === '—' || !page || page === '—') {
    return { present: false, label: '—', tooltip: 'Not found in this year\'s file' };
  }
  // Extract year from filename: "year1.pdf" → "2023"; "2023_audit.pdf" → "2023"; "audit_2024.pdf" → "2024"
  const yearMatch = filename.match(/(20\d{2})/);
  const yearShort = yearMatch ? yearMatch[1] : extractYearNum(filename);
  return {
    present: true,
    label: yearShort ? `'${yearShort.slice(-2)}·p${page}` : `p${page}`,
    tooltip: `${filename} · page ${page}`,
  };
}

function extractYearNum(filename) {
  const m = filename.match(/year\s*([123])/i);
  if (m) {
    const map = { '1': '2023', '2': '2024', '3': '2025' };
    return map[m[1]];
  }
  return null;
}
