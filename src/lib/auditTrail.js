// Append-only, tamper-evident audit log
// Each entry is chained to the previous entry's hash.
// Editing ANY past entry breaks the chain — detectable by verifier.

const STORAGE_KEY = "cd_audit_trail_v1";

async function hashEntry(entry) {
  const data = new TextEncoder().encode(JSON.stringify(entry));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function appendAudit(action, details) {
  const trail = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const prevHash = trail.length > 0 ? trail[trail.length - 1].hash : "GENESIS";

  const entry = {
    sequence: trail.length + 1,
    timestamp: new Date().toISOString(),
    action,
    details,
    prevHash
  };
  entry.hash = await hashEntry(entry);

  trail.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trail));
  return entry;
}

export function getAuditTrail() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

export async function verifyAuditChain() {
  const trail = getAuditTrail();
  if (trail.length === 0) return { valid: true, entries: 0 };

  let prevHash = "GENESIS";
  for (const entry of trail) {
    if (entry.prevHash !== prevHash) {
      return { valid: false, brokenAt: entry.sequence, reason: "prevHash mismatch" };
    }
    const expected = await hashEntry({ ...entry, hash: undefined });
    if (expected !== entry.hash) {
      return { valid: false, brokenAt: entry.sequence, reason: "hash mismatch" };
    }
    prevHash = entry.hash;
  }
  return { valid: true, entries: trail.length };
}

export function exportAuditTrail() {
  const trail = getAuditTrail();
  const blob = new Blob([JSON.stringify(trail, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Audit_Trail_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
