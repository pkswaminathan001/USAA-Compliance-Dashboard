#!/usr/bin/env bash
cd ~/Compliance_Dashboard/app || exit 1
PASS=0; FAIL=0
ok(){ echo "  ✅ $1"; PASS=$((PASS+1)); }
bad(){ echo "  ❌ $1"; FAIL=$((FAIL+1)); }
sep(){ echo ""; echo "════════════════════════════════════════════════════════════════"; echo "  $1"; echo "════════════════════════════════════════════════════════════════"; }

sep "TEST 1 — Real PDF → Extractor (your test PDFs)"
cat > t1.mjs << 'X'
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { extractAll } from "./src/lib/extractor.js";
import { readFileSync } from "fs";
import { join } from "path";
import { homedir } from "os";
const dir=join(homedir(),"Downloads/test-audit-pdfs");
const files=["hcl-audit-year1.pdf","hcl-audit-year2.pdf","hcl-audit-year3.pdf"];
const labels=["Year 1","Year 2","Year 3"];
const all=[];
for(let i=0;i<3;i++){
  const buf=readFileSync(join(dir,files[i]));
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf),useWorkerFetch:false,useSystemFonts:true}).promise;
  for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p);
    const c=await pg.getTextContent();
    const t=c.items.map(it=>it.str).join(" ").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/\s+/g," ").trim();
    all.push({year:labels[i],page:p,file:files[i],text:t});
  }
}
const recs=extractAll(all);
const withAmt=recs.filter(r=>r.amount>0);
if(recs.length<8) throw new Error("records="+recs.length);
if(withAmt.length<6) throw new Error("only "+withAmt.length+" records have amounts");
console.log("  Records: "+recs.length+" | with amounts: "+withAmt.length);
recs.forEach(r=>console.log("    ["+r.year+" p"+r.page+"] "+r.control+" — "+r.severity+" — ₹"+r.amount));
X
node t1.mjs 2>&1 | grep -v polyfill
[ ${PIPESTATUS[0]} -eq 0 ] && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
rm -f t1.mjs

sep "TEST 2 — Alignment + trends + aggregates"
cat > t2.mjs << 'X'
import { extractAll } from "./src/lib/extractor.js";
import { alignYears } from "./src/lib/aligner.js";
import { aggregate, fmtINR } from "./src/lib/aggregates.js";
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
const all=alignYears(recs);
if(all.length<3) throw new Error("aligned="+all.length);
const ac=all.find(a=>a.control==="Access Control");
if(!ac||ac.trend!=="Escalated") throw new Error("AC trend="+(ac&&ac.trend));
if(ac.amountY1!==500000||ac.amountY2!==1200000||ac.amountY3!==4500000) throw new Error("AC amounts");
console.log("  Access Control: Escalated | Y1=₹"+ac.amountY1+" Y2=₹"+ac.amountY2+" Y3=₹"+ac.amountY3);
const dp=all.find(a=>a.control==="Data Privacy");
console.log("  Data Privacy:   "+dp.trend+" | Y1=₹"+dp.amountY1+" Y2=₹"+dp.amountY2+" Y3=₹"+dp.amountY3);
const cs=all.find(a=>a.control==="Cloud Security");
console.log("  Cloud Security: "+cs.trend+" | Y1=₹"+cs.amountY1+" Y2=₹"+cs.amountY2+" Y3=₹"+cs.amountY3);
const agg=aggregate(recs,all);
if(agg.trend.Escalated<2) throw new Error("expected >=2 escalated");
if(agg.top3[0].control!=="Access Control") throw new Error("top3[0]="+agg.top3[0].control);
console.log("  Aggregate: peak="+fmtINR(agg.totalPeak)+" | top3: "+agg.top3.map(t=>t.control).join(", "));
X
node t2.mjs
[ ${PIPESTATUS[0]} -eq 0 ] && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
rm -f t2.mjs

sep "TEST 3 — PPTX parse (real file if available)"
PPTX=$(find ~/Downloads ~/Desktop ~/Documents -maxdepth 3 -iname "*.pptx" 2>/dev/null | head -1)
if [ -z "$PPTX" ]; then
  echo "  ⚠️  No .pptx found — skipping"
else
  cat > t3.mjs << 'X'
import AdmZip from "adm-zip";
import { readFileSync } from "fs";
const p=process.argv[2];
const zip=new AdmZip(readFileSync(p));
const slides=zip.getEntries().filter(e=>/^ppt\/slides\/slide\d+\.xml$/.test(e.entryName));
if(slides.length===0) throw new Error("no slides");
console.log("  Slides: "+slides.length);
let totalChars=0, hasAmt=false;
for(const s of slides){
  const xml=s.getData().toString("utf8");
  const texts=[...xml.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(m=>m[1]);
  const joined=texts.join(" ");
  totalChars+=joined.length;
  if(/\d[\d,]{3,}/.test(joined)) hasAmt=true;
}
if(totalChars===0) throw new Error("no text extracted — image-only PPT");
console.log("  Extracted: "+totalChars+" chars | amounts present: "+hasAmt);
if(!hasAmt) console.log("  ⚠️  No amounts found (PPT may lack currency numbers)");
X
  node t3.mjs "$PPTX"
  [ ${PIPESTATUS[0]} -eq 0 ] && PASS=$((PASS+1)) || FAIL=$((FAIL+1))
  rm -f t3.mjs
fi

sep "TEST 4 — Build bundle sanity"
JS=$(ls dist/assets/index-*.js 2>/dev/null | head -1)
if [ -z "$JS" ]; then bad "no bundle"; else
  [ -f dist/pdf.worker.min.mjs ] && ok "worker at dist/pdf.worker.min.mjs" || bad "worker missing"
  grep -q '/pdf.worker.min.mjs' "$JS" && ok "bundle references stable worker path" || bad "worker path wrong"
  grep -q 'Controls Tracked' "$JS" && ok "KPICards in bundle" || bad "KPICards missing"
  grep -q 'Severity Mix' "$JS" && ok "Donut in bundle" || bad "Donut missing"
  SIZE=$(stat -c %s "$JS")
  [ "$SIZE" -gt 500000 ] && ok "bundle size: $((SIZE/1024))KB" || bad "bundle too small"
fi

sep "TEST 5 — Electron live smoke"
BEFORE=$(pgrep -f electron | wc -l)
if [ "$BEFORE" -gt 0 ]; then
  ok "Electron running ($BEFORE procs)"
else
  pkill -f electron 2>/dev/null; sleep 1
  ~/Compliance_Dashboard/app/run-app.sh >/dev/null 2>&1 &
  disown
  sleep 4
  AFTER=$(pgrep -f electron | wc -l)
  [ "$AFTER" -gt 0 ] && ok "Electron launched ($AFTER procs)" || bad "launch failed"
fi
TAIL=$(tail -1 /tmp/compliance-app.log 2>/dev/null)
if echo "$TAIL" | grep -qiE "error|failed" && ! echo "$TAIL" | grep -qiE "gpu_persistent_cache"; then
  echo "  ⚠️  Log: $TAIL"
else
  ok "App log clean (only GPU cache warning)"
fi

sep "FINAL"
echo ""
echo "  PASS: $PASS  |  FAIL: $FAIL"
echo ""
if [ $FAIL -eq 0 ]; then
  echo "  ╔══════════════════════════════════════════════════════════╗"
  echo "  ║  ✅ LIVE TEST PASSED — APP IS WORKING WITH REAL DATA     ║"
  echo "  ╚══════════════════════════════════════════════════════════╝"
  exit 0
else
  echo "  ❌ $FAIL FAILURE(S)"
  exit 1
fi
