export const CONTROL_KEYWORDS = {
  "Access Control":      [/access control/i, /privileged access/i, /admin account/i, /iam/i, /role[- ]based/i, /user provisioning/i, /password polic/i, /mfa/i, /authentication/i],
  "Data Privacy":        [/data privacy/i, /personal data/i, /gdpr/i, /dpdp/i, /pii/i, /confidential/i, /data protection/i, /privacy policy/i, /consent/i],
  "Audit":               [/internal audit/i, /audit cycle/i, /findings/i, /observation/i, /audit report/i, /compliance check/i, /statutory audit/i, /audit trail/i],
  "License":             [/licen[cs]e/i, /software licen/i, /subscription/i, /entitlement/i, /renewal/i, /expiry/i],
  "Penalty":             [/penalt/i, /\bfine\b/i, /regulatory fine/i, /monetary penalty/i, /liquidated damages/i],
  "Regulatory Filing":   [/mca filing/i, /regulatory filing/i, /sebi/i, /rbi/i, /statutory/i, /return filing/i, /annual return/i, /disclosure/i],
  "Third-Party Risk":    [/vendor risk/i, /supplier/i, /third[- ]party/i, /outsourc/i, /vendor management/i, /due diligence/i, /sub[- ]?processor/i],
  "Business Continuity": [/\bbcp\b/i, /disaster recovery/i, /continuity/i, /\bdr\b/i, /resilience/i, /failover/i, /recovery time/i],
  "AI Governance":       [/ai governance/i, /ai system/i, /model risk/i, /algorithm/i, /machine learning/i, /automated decision/i, /ai ethic/i],
  "Cyber Security":      [/cyber/i, /information security/i, /infosec/i, /vulnerab/i, /threat/i, /firewall/i, /intrusion/i, /malware/i, /ransomware/i, /patch management/i],
  "Cloud Security":      [/cloud security/i, /\baws\b/i, /\bazure\b/i, /\bgcp\b/i, /cloud infrastructure/i, /s3 bucket/i, /misconfiguration/i],
  "Data Backup":         [/backup/i, /retention/i, /archive/i, /restore/i, /snapshot/i, /data loss/i],
  "Change Management":   [/change management/i, /change request/i, /cab approval/i, /release management/i, /deployment/i],
  "Incident Response":   [/incident response/i, /\bsoc\b/i, /breach notification/i, /incident report/i, /post[- ]?mortem/i, /containment/i],
  "Physical Security":   [/physical security/i, /cctv/i, /badge access/i, /server room/i, /data center/i, /lock/i],
  "Training & Awareness":[/security awareness/i, /training/i, /phishing simulation/i, /onboarding/i, /mandatory training/i],
  "Segregation of Duties":[/segregation of duties/i, /\bsod\b/i, /separation of duties/i, /dual control/i, /four[- ]?eyes/i],
  "Encryption":          [/encryption/i, /\baes\b/i, /\btls\b/i, /\bssl\b/i, /crypto/i, /key management/i, /kms/i],
  "Asset Management":    [/asset management/i, /inventory/i, /cmdb/i, /hardware inventory/i, /software inventory/i, /it asset/i],
  "Whistleblower":       [/whistleblower/i, /ethics hotline/i, /grievance/i, /speak[- ]up/i, /ombudsman/i],
};

export const RISK_FLAGS = /(risk|threat|gap|non[- ]?compliance|violation|deficien|escalat|fail|missed|critical|breach|incident|high|severe|material|significant)/i;

export const SEVERITY = [
  { level: "Critical", rx: /(critical|severe|major breach|catastroph|high risk|significant risk|material weakness|s1|p1)/i },
  { level: "High",     rx: /(high risk|high|significant|material|escalat|s2|p2)/i },
  { level: "Medium",   rx: /(medium|moderate|s3|p3)/i },
  { level: "Low",      rx: /(low|minor|negligible|s4|p4)/i },
];

// Currency regex — supports ₹, ¹ (jsPDF font bug), INR, Rs, $, USD, EUR, GBP
const AMOUNT_RX = /(?:₹|¹|INR|Rs\.?|Rupees|\$|USD|EUR|€|GBP|£)\s*([\d][\d, ]{0,20}\d|[\d])\s*(lakhs?|crores?|lacs?|cr\b|l\b|k\b|m\b|bn\b)?/gi;
const NUM_LAKH_RX = /([\d,]+(?:\.\d+)?)\s*(lakhs?|crores?)/gi;
// Fallback: bare numbers with word markers — no currency symbol needed
const FALLBACK_AMOUNT_RX = /\b(\d{1,3}(?:,\d{2,3}){1,}|\d{4,})\b\s*(lakhs?|lacs?|crores?|cr\b)?/gi;

function toNumber(raw, unit) {
  const n = parseFloat(String(raw).replace(/,/g, ""));
  const u = (unit || "").toLowerCase().replace(/s$/, "").trim();
  if (u === "lakh" || u === "lac" || u === "l") return n * 1e5;
  if (u === "crore" || u === "cr") return n * 1e7;
  if (u === "k") return n * 1e3;
  if (u === "m") return n * 1e6;
  if (u === "bn") return n * 1e9;
  return n;
}

function detectControl(text) {
  // Score each control by number of distinct pattern hits.
  // "Penalty" is treated as a weak/fallback signal — only wins if no
  // substantive control category matched.
  let best = null;
  let bestScore = 0;
  for (const [name, rxs] of Object.entries(CONTROL_KEYWORDS)) {
    let hits = 0;
    for (const rx of rxs) if (rx.test(text)) hits++;
    if (hits === 0) continue;
    // Penalty is a "meta" category that fires on most audit text;
    // require it to hit at least 2 patterns to compete.
    const weighted = name === "Penalty" ? (hits >= 2 ? hits : 0) : hits;
    if (weighted > bestScore) {
      bestScore = weighted;
      best = name;
    }
  }
  if (best) return best;
  // Fallback: heading-like first line
  const headingMatch = text.match(/^([A-Z][A-Za-z ]{3,40})(?:\s*[:\n-]|\n)/);
  if (headingMatch) return headingMatch[1].trim();
  return "Unclassified";
}

function detectSeverity(text) {
  for (const s of SEVERITY) if (s.rx.test(text)) return s.level;
  return "Unknown";
}

function extractAmounts(text) {
  const cleaned = text.replace(/(\d)\s+(?=[\d,])/g, "$1");
  const out = [];
  let m;
  AMOUNT_RX.lastIndex = 0;
  while ((m = AMOUNT_RX.exec(cleaned))) out.push(toNumber(m[1], m[2]));
  NUM_LAKH_RX.lastIndex = 0;
  while ((m = NUM_LAKH_RX.exec(cleaned))) out.push(toNumber(m[1], m[2]));
  const filtered = out.filter(n => isFinite(n) && n > 0);
  // If nothing found via currency-prefixed patterns, try bare-number fallback
  if (filtered.length === 0) {
    FALLBACK_AMOUNT_RX.lastIndex = 0;
    while ((m = FALLBACK_AMOUNT_RX.exec(cleaned))) {
      const n = toNumber(m[1], m[2]);
      // skip small numbers likely to be counts (e.g. "12 systems")
      if (n >= 10000) filtered.push(n);
    }
  }
  return filtered;
}

function countKeywordMatches(text) {
  let count = 0;
  for (const rxs of Object.values(CONTROL_KEYWORDS)) {
    for (const rx of rxs) if (rx.test(text)) { count++; break; }
  }
  if (RISK_FLAGS.test(text)) count++;
  return count;
}

function extractRecordsLegacy({ year, page, text, file }) {
  if (!text || typeof text !== "string") return [];
  // Scrub NULs and stray control chars (jsPDF font-encoding bug)
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
  const segments = text
    .split(/\n{2,}|(?=\b(?:risk|control|observation|finding)\b[^\n]{0,40}:)/i)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const records = [];
  for (const seg of segments) {
    const control = sanitizeText(detectControl(seg));
    if (control === "Unclassified" && !RISK_FLAGS.test(seg)) continue;
    const amounts = extractAmounts(seg);
    const severity = detectSeverity(seg);
    const matches = countKeywordMatches(seg);
    const confidence = matches >= 3 ? "High" : matches === 2 ? "Medium" : "Low";
    const isRisk = RISK_FLAGS.test(seg);

    records.push({
      id: year + "-" + page + "-" + records.length,
      year, page, file,
      control,
      severity,
      isRisk,
      confidence,
      amounts,
      amount: amounts.length ? Math.max(...amounts) : 0,
      summary: sanitizeText(seg.slice(0, 280)),
    });
  }
  return records;
}

export function extractAll(yearPages) {
  return yearPages.flatMap(p => extractRecords(p));
}


const HEAD_RX = /^\s*(?:#{1,6}\s*)?(\d{1,2})[.)]\s+([A-Za-z][^\n]{2,60})$/;
const NEGATIVE_RX = /\b(no|zero|nil)\s+(violations?|penalt\w*|findings?|issues?|breach\w*)/i;

function headingToControl(h) {
  const norm = h.trim().toLowerCase();
  for (const name of Object.keys(CONTROL_KEYWORDS)) {
    if (name.toLowerCase() === norm) return name;
  }
  const guess = detectControl(h);
  return guess === "Unclassified" ? h.trim() : guess;
}


function sanitizeText(str) {
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function extractRecords({ year, page, text, file }) {
  if (!text || typeof text !== "string") return [];
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  // Year comes from the report title when present, not from the upload slot
  const ym = text.match(/Audit Report\s*[-\u2013\u2014]\s*Year\s*([1-9])\b/i);
  if (ym) year = "Year " + ym[1];

  const sections = [];
  let cur = null;
  for (const line of text.split("\n")) {
    const m = line.match(HEAD_RX);
    if (m) { cur = { heading: m[2].trim(), body: [] }; sections.push(cur); }
    else if (cur && line.trim()) cur.body.push(line.trim());
  }
  if (sections.length === 0) return extractRecordsLegacy({ year, page, text, file });

  const records = [];
  for (const s of sections) {
    const body = s.body.join(" ");
    if (body.length < 5) continue;
    const full = s.heading + ". " + body;
    const control = headingToControl(s.heading);
    const amounts = extractAmounts(body);
    const severity = detectSeverity(body);
    const negative = NEGATIVE_RX.test(body);
    const isRisk = !negative && RISK_FLAGS.test(body);
    records.push({
      id: year + "-" + page + "-" + records.length,
      year, page, file,
      control, heading: s.heading,
      severity, isRisk,
      confidence: "High",
      amounts,
      amount: amounts.length ? Math.max(...amounts) : 0,
      summary: full.slice(0, 280),
    });
  }
  return records;
}
