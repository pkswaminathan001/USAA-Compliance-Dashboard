// Simple local audit trail — no server, no auth
const KEY = "compliance_audit_log_v1";

export function logEvent(type, detail) {
  try {
    const arr = JSON.parse(localStorage.getItem(KEY) || "[]");
    arr.push({ ts: new Date().toISOString(), type, detail });
    // keep last 500
    if (arr.length > 500) arr.splice(0, arr.length - 500);
    localStorage.setItem(KEY, JSON.stringify(arr));
  } catch (e) { /* localStorage unavailable — silently skip */ }
}

export function getLog() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
  catch (e) { return []; }
}

export function clearLog() {
  try { localStorage.removeItem(KEY); } catch (e) {}
}
