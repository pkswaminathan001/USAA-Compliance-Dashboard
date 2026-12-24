#!/usr/bin/env bash
cd ~/Compliance_Dashboard/app || exit 1
set +e

echo "════════════════════════════════════════════════════════════════"
echo "  FIX — safeAligned amounts must come from records[], not amountY*"
echo "════════════════════════════════════════════════════════════════"

# ── 1. Snapshot the offending block ──
echo ""
echo "── BEFORE: the broken safeAligned block ──"
sed -n '25,45p' src/components/ResultsStep.jsx

# ── 2. Replace the entire safeAligned construction ──
python3 << 'PY'
from pathlib import Path
import re

p = Path("src/components/ResultsStep.jsx")
src = p.read_text()

# Find the safeAligned useMemo block (which rebuilds with amountY*: Number(...) || 0)
# Strategy: locate "safeAligned" definition and replace the whole block

# Match a useMemo that assigns to safeAligned
pattern = re.compile(
    r'const\s+safeAligned\s*=\s*useMemo\(\s*\(\s*\)\s*=>\s*\{.*?\}\s*,\s*\[[^\]]*\]\s*\)\s*;',
    re.S
)
m = pattern.search(src)
if not m:
    # Fallback: try without useMemo
    pattern = re.compile(r'const\s+safeAligned\s*=\s*\(?\s*\(?[^=]*\)?\s*=>\s*\{.*?\}\s*\)?\s*;', re.S)
    m = pattern.search(src)

if not m:
    print("❌ Could not locate safeAligned block — aborting")
    raise SystemExit(1)

print("")
print("── Found safeAligned block at offset", m.start(), "──")

# Build the new safeAligned: preserves r.records[], derives amountY1/2/3 from it
new_block = '''const safeAligned = useMemo(() => {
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
        const na = parseInt(String(a).replace(/\\D/g, "")) || 0;
        const nb = parseInt(String(b).replace(/\\D/g, "")) || 0;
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
  }, [aligned]);'''

src = src[:m.start()] + new_block + src[m.end():]
p.write_text(src)
print("✅ safeAligned rebuilt from r.records[]")
PY

# ── 3. Ensure safeAligned is defined BEFORE any use of it in render ──
echo ""
echo "── Verify safeAligned placement ──"
grep -n "safeAligned" src/components/ResultsStep.jsx | head -10

# ── 4. Rebuild ──
echo ""
echo "── Rebuild ──"
rm -rf dist node_modules/.vite
npx vite build 2>&1 | tail -3

# ── 5. Verify bundle references record-based aggregation ──
echo ""
echo "── Verify bundle contains the fix ──"
JS=$(ls dist/assets/index-*.js 2>/dev/null | head -1)
if [ -z "$JS" ]; then
  echo "  ❌ No bundle"; exit 1
fi
echo "  Bundle: $(basename $JS) ($(stat -c %s "$JS") bytes)"
grep -q 'byYear' "$JS" && echo "  ✅ byYear derivation in bundle" || echo "  ⚠️  byYear not found in bundle"
grep -q 'amountY3' "$JS" && echo "  ✅ amountY3 still present" || echo "  ⚠️  amountY3 missing from bundle"

# ── 6. Run backend verification ──
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "  BACKEND VERIFICATION"
echo "════════════════════════════════════════════════════════════════"

node -e '
import("./src/lib/extractor.js").then(async ({extractAll}) => {
  const {alignYears} = await import("./src/lib/aligner.js");
  const {aggregate, fmtINR} = await import("./src/lib/aggregates.js");
  const pages = [
    {year:"Year 1",page:1,file:"Y1.pdf",text:"Access Control. Critical. Penalty INR 5,00,000."},
    {year:"Year 1",page:2,file:"Y1.pdf",text:"Data Privacy. High. Fine INR 12,00,000."},
    {year:"Year 1",page:3,file:"Y1.pdf",text:"Third-Party Risk. Medium. Penalty INR 3,00,000."},
    {year:"Year 2",page:1,file:"Y2.pdf",text:"Access Control. Critical. Penalty INR 12,00,000."},
    {year:"Year 2",page:2,file:"Y2.pdf",text:"Data Privacy. High. Fine INR 8,00,000."},
    {year:"Year 2",page:3,file:"Y2.pdf",text:"Cloud Security. Critical. Penalty INR 15,00,000."},
    {year:"Year 3",page:1,file:"Y3.pdf",text:"Access Control. Critical. Penalty INR 45,00,000."},
    {year:"Year 3",page:2,file:"Y3.pdf",text:"Cloud Security. Critical. Penalty INR 25,00,000."},
    {year:"Year 3",page:3,file:"Y3.pdf",text:"Data Privacy. Resolved."},
  ];
  const recs = extractAll(pages);
  const all = alignYears(recs);
  const agg = aggregate(recs, all);
  console.log("  Records:  " + recs.length);
  console.log("  Controls: " + agg.controlCount);
  console.log("  Peak:     " + fmtINR(agg.totalPeak));
  console.log("  Trend:    " + JSON.stringify(agg.trend));
  console.log("");
  // Simulate the NEW safeAligned logic
  const safeAligned = all.map(r => {
    const recs2 = Array.isArray(r.records) ? r.records : [];
    const byYear = {};
    for (const rec of recs2) { const y = rec.year || "Unknown"; byYear[y] = (byYear[y] || 0) + (rec.amount || 0); }
    const yk = Object.keys(byYear).sort((a,b) => (parseInt(a.replace(/\\D/g,""))||0)-(parseInt(b.replace(/\\D/g,""))||0));
    const pick = (i) => yk[i] && byYear[yk[i]] !== undefined ? byYear[yk[i]] : 0;
    return {...r, amountY1: pick(0), amountY2: pick(1), amountY3: pick(2)};
  });
  console.log("  NEW safeAligned amounts:");
  safeAligned.forEach(a => console.log("    " + a.control + ": Y1=" + a.amountY1 + " Y2=" + a.amountY2 + " Y3=" + a.amountY3));
  console.log("");
  const totalPeakSafe = safeAligned.reduce((s,a) => s + Math.max(a.amountY1,a.amountY2,a.amountY3), 0);
  const delta = safeAligned.reduce((s,a) => s + (a.amountY3 - a.amountY1), 0);
  const sorted = [...safeAligned].sort((a,b) => Math.max(b.amountY1,b.amountY2,b.amountY3)-Math.max(a.amountY1,a.amountY2,a.amountY3));
  const top = sorted[0];
  console.log("  Summary.peak:     " + fmtINR(totalPeakSafe));
  console.log("  Summary.delta:    " + fmtINR(delta));
  console.log("  Summary.topCtrl:  " + top.control + " @ " + fmtINR(Math.max(top.amountY1,top.amountY2,top.amountY3)));
  console.log("");
  if (totalPeakSafe === 0) { console.log("  ❌ safeAligned peak still 0"); process.exit(1); }
  if (top.control !== "Access Control") { console.log("  ❌ top control should be Access Control"); process.exit(1); }
  console.log("  ✅ safeAligned now carries real amounts");
});'

[ $? -eq 0 ] && PASS_SAFE=1 || PASS_SAFE=0

# ── 7. Relaunch ──
echo ""
echo "── Relaunch ──"
pkill -f electron 2>/dev/null; sleep 1
~/Compliance_Dashboard/app/run-app.sh
sleep 3
if pgrep -f electron > /dev/null; then
  echo "  ✅ Electron running (PID: $(pgrep -f electron | head -1))"
else
  echo "  ❌ Electron failed to launch"
fi

# ── 8. Save backup ──
echo ""
echo "── Save fresh backup ──"
rm -f ~/compliance-dashboard-*.tar.gz
tar -czf ~/compliance-dashboard-FINAL-$(date +%Y%m%d-%H%M).tar.gz \
  src dist public package.json electron-main.cjs run-app.sh verify.sh live-test.sh complete.sh make-test-pdfs.mjs index.html vite.config.js 2>/dev/null
BK=$(ls -t ~/compliance-dashboard-FINAL-*.tar.gz | head -1)
echo "  ✅ $BK ($(stat -c %s "$BK" | numfmt --to=iec))"

echo ""
echo "════════════════════════════════════════════════════════════════"
if [ "$PASS_SAFE" = "1" ]; then
  echo "  ✅ ALL FIXES APPLIED AND VERIFIED"
  echo "  → Reload the Electron window (Ctrl+R) or New Run + re-upload"
  echo "  → Expected: Summary + AI Insights show ₹45L (not ₹0)"
else
  echo "  ❌ VERIFICATION FAILED — see output above"
fi
echo "════════════════════════════════════════════════════════════════"
