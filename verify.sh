#!/usr/bin/env bash
cd ~/Compliance_Dashboard/app || exit 1
PASS=0; FAIL=0; WARN=0
ok(){ echo "  ✅ $1"; PASS=$((PASS+1)); }
bad(){ echo "  ❌ $1"; FAIL=$((FAIL+1)); }
warn(){ echo "  ⚠️  $1"; WARN=$((WARN+1)); }
sep(){ echo ""; echo "════════════════════════════════════════════════════════════════"; echo "  $1"; echo "════════════════════════════════════════════════════════════════"; }

sep "1. ENVIRONMENT"
node --version >/dev/null 2>&1 && ok "node $(node --version)" || bad "node missing"
[ -f package.json ] && ok "package.json" || bad "package.json missing"
[ -d node_modules ] && ok "node_modules" || bad "node_modules missing"

sep "2. SOURCE FILES"
for f in src/lib/pdfParser.js src/lib/extractor.js src/lib/aligner.js src/lib/aggregates.js src/components/KPICards.jsx src/components/Donut.jsx src/components/ResultsStep.jsx; do
  [ -f "$f" ] && ok "$f ($(wc -l < $f)L)" || bad "$f MISSING"
done

sep "3. MODULE SYNTAX"
node -e "import('./src/lib/extractor.js').then(m=>{if(Object.keys(m.CONTROL_KEYWORDS).length!==20)throw Error('controls');console.log('  ✅ extractor: 20 controls')}).catch(e=>{console.log('  ❌ extractor: '+e.message);process.exit(1)})" && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
node -e "import('./src/lib/aligner.js').then(m=>{if(typeof m.alignYears!=='function')throw Error('alignYears');console.log('  ✅ aligner: alignYears')}).catch(e=>{console.log('  ❌ aligner: '+e.message);process.exit(1)})" && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
node -e "import('./src/lib/aggregates.js').then(m=>{if(typeof m.aggregate!=='function'||typeof m.fmtINR!=='function')throw Error('exports');console.log('  ✅ aggregates: aggregate+fmtINR')}).catch(e=>{console.log('  ❌ aggregates: '+e.message);process.exit(1)})" && PASS=$((PASS+1)) || FAIL=$((FAIL+1))

sep "4. LIVE PIPELINE — real assertions"
cat > /tmp/v_pipe.mjs << 'XEOF'
import { extractAll } from "/home/swaminathan/Compliance_Dashboard/app/src/lib/extractor.js";
import { alignYears } from "/home/swaminathan/Compliance_Dashboard/app/src/lib/aligner.js";
import { aggregate, fmtINR } from "/home/swaminathan/Compliance_Dashboard/app/src/lib/aggregates.js";
const pages=[
 {year:"Year 1",page:1,file:"t.pdf",text:"Access Control. Privileged access. Critical. Penalty INR 5,00,000."},
 {year:"Year 2",page:1,file:"t.pdf",text:"Access Control. Privileged access. Critical. Penalty INR 12,00,000."},
 {year:"Year 3",page:1,file:"t.pdf",text:"Access Control. Privileged access. Critical. Penalty INR 45,00,000."},
 {year:"Year 1",page:1,file:"t.pdf",text:"Data Privacy. GDPR. High. Fine INR 12,00,000."},
 {year:"Year 2",page:1,file:"t.pdf",text:"Data Privacy. GDPR. High. Fine INR 8,00,000."},
 {year:"Year 3",page:1,file:"t.pdf",text:"Data Privacy. GDPR. Resolved. No penalties."},
 {year:"Year 1",page:1,file:"t.pdf",text:"Cloud Security. AWS S3. Medium. Fine INR 3,00,000."},
 {year:"Year 2",page:1,file:"t.pdf",text:"Cloud Security. AWS S3. Critical. Fine INR 15,00,000."},
 {year:"Year 3",page:1,file:"t.pdf",text:"Cloud Security. AWS S3. Critical. Fine INR 25,00,000."},
];
const recs=extractAll(pages);
if(recs.length<8) throw new Error("records="+recs.length);
console.log("  ✅ extractAll: "+recs.length+" records");
const ac=recs.find(r=>r.year==="Year 3"&&r.control==="Access Control");
if(!ac||ac.amount!==4500000) throw new Error("Y3 AC="+(ac&&ac.amount));
console.log("  ✅ Y3 Access Control = ₹"+ac.amount);
const dp=recs.find(r=>r.year==="Year 2"&&r.control==="Data Privacy");
if(!dp||dp.amount!==800000) throw new Error("Y2 DP="+(dp&&dp.amount));
console.log("  ✅ Y2 Data Privacy = ₹"+dp.amount);
const all=alignYears(recs);
if(all.length<3) throw new Error("aligned="+all.length);
console.log("  ✅ alignYears: "+all.length+" controls");
const acT=all.find(a=>a.control==="Access Control");
if(!acT||acT.trend!=="Escalated") throw new Error("AC trend="+(acT&&acT.trend));
if(acT.amountY1!==500000||acT.amountY2!==1200000||acT.amountY3!==4500000) throw new Error("AC amounts");
console.log("  ✅ Access Control: Escalated 5L→12L→45L");
const agg=aggregate(recs,all);
if(agg.controlCount!==all.length) throw new Error("agg count");
if(agg.trend.Escalated<1) throw new Error("agg escalated");
if(agg.top3.length===0) throw new Error("top3 empty");
console.log("  ✅ aggregate: "+agg.controlCount+" ctrls, peak "+fmtINR(agg.totalPeak)+", top3 "+agg.top3.map(t=>t.control).join(","));
XEOF
node /tmp/v_pipe.mjs 2>&1 | sed 's/^/  /'
[ ${PIPESTATUS[0]} -eq 0 ] && PASS=$((PASS+1)) || FAIL=$((FAIL+1))

sep "5. REAL PDF PARSE"
if [ -f ~/Downloads/test-audit-pdfs/hcl-audit-year1.pdf ]; then
cat > v_pdf.mjs << 'XEOF'
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { readFileSync } from "fs";
const p=process.env.HOME+"/Downloads/test-audit-pdfs/hcl-audit-year1.pdf";
const buf=readFileSync(p);
const pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf),useWorkerFetch:false,useSystemFonts:true}).promise;
if(pdf.numPages!==3) throw new Error("pages="+pdf.numPages);
let chars=0, hasAmt=false;
for(let i=1;i<=pdf.numPages;i++){
  const pg=await pdf.getPage(i);
  const c=await pg.getTextContent();
  const t=c.items.map(it=>it.str).join(" ").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/\s+/g," ").trim();
  chars+=t.length;
  if(/\d{1,3}(,\d{2,3})+/.test(t)) hasAmt=true;
}
if(chars<200) throw new Error("chars="+chars);
if(!hasAmt) throw new Error("no amounts");
console.log("  ✅ PDF: 3 pages, "+chars+" chars, amounts present");
XEOF
node v_pdf.mjs 2>&1 | grep -v "polyfill" | sed 's/^/  /'
rm -f v_pdf.mjs
[ ${PIPESTATUS[0]} -eq 0 ] && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
else
warn "test-audit-pdfs not found — skipping PDF parse"
fi

sep "6. BUILD ARTIFACTS"
[ -f dist/index.html ] && ok "dist/index.html ($(stat -c %s dist/index.html)B)" || bad "dist/index.html missing"
[ -f dist/pdf.worker.min.mjs ] && ok "dist/pdf.worker.min.mjs ($(stat -c %s dist/pdf.worker.min.mjs)B)" || bad "dist/pdf.worker.min.mjs missing"
JS=$(ls dist/assets/index-*.js 2>/dev/null | head -1)
if [ -n "$JS" ]; then
  ok "bundle: $(basename $JS) ($(stat -c %s $JS)B)"
  grep -q '/pdf.worker.min.mjs' "$JS" 2>/dev/null && ok "bundle: stable worker path ✓" || bad "bundle: worker path broken"
  grep -q 'Controls Tracked' "$JS" 2>/dev/null && ok "bundle: KPICards ✓" || bad "bundle: KPICards missing"
  grep -q 'Severity Mix' "$JS" 2>/dev/null && ok "bundle: Donut ✓" || bad "bundle: Donut missing"
else
  bad "no dist/assets/index-*.js"
fi

sep "7. ELECTRON"
if pgrep -f "electron" >/dev/null 2>&1; then
  ok "Electron already running ($(pgrep -f electron | wc -l) procs)"
  RESTART=0
else
  warn "Electron not running — will launch"
  RESTART=1
fi

sep "SUMMARY"
echo ""
echo "  PASS: $PASS  |  FAIL: $FAIL  |  WARN: $WARN"
echo ""
if [ $FAIL -eq 0 ]; then
  echo "  ╔══════════════════════════════════════════════════════════╗"
  echo "  ║  ✅ ALL CHECKS PASSED — PRODUCTION READY                 ║"
  echo "  ╚══════════════════════════════════════════════════════════╝"
else
  echo "  ╔══════════════════════════════════════════════════════════╗"
  echo "  ║  ❌ $FAIL FAILURE(S) — see above                            ║"
  echo "  ╚══════════════════════════════════════════════════════════╝"
fi
echo ""

# Launch electron in background (detached from shell)
if [ "$RESTART" = "1" ]; then
  echo "  ── Launching Electron ──"
  nohup ~/Compliance_Dashboard/app/run-app.sh >/dev/null 2>&1 &
  disown
  sleep 3
  if pgrep -f "electron" >/dev/null 2>&1; then
    echo "  ✅ Electron launched (PID: $(pgrep -f 'electron' | head -1))"
  else
    echo "  ❌ Electron failed to launch"
  fi
fi

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "  DONE. Prompt returning."
echo "════════════════════════════════════════════════════════════════"
exit 0
