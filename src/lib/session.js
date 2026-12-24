import { encryptSession, decryptSession } from "./crypto.js";

export const SESSION_SCHEMA_VERSION = 2;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_RECORDS   = 10000;
const MAX_ALIGNED   = 5000;

async function computeHash(payload) {
  const canonical = JSON.stringify({
    schemaVersion: payload.schemaVersion,
    records: payload.records,
    aligned: payload.aligned
  });
  const data = new TextEncoder().encode(canonical);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function saveSessionFile(data, password) {
  if (!password || password.length < 12) {
    throw new Error("Password must be at least 12 characters for compliance-grade security");
  }

  const basePayload = {
    schemaVersion: SESSION_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    meta: {
      recordCount: (data.records || []).length,
      controlCount: (data.aligned || []).length,
      files: data.files || []
    },
    records: data.records || [],
    aligned: data.aligned || []
  };

  const integrity = await computeHash(basePayload);
  const envelope = await encryptSession({ ...basePayload, integrity }, password);

  const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Compliance_Audit_${new Date().toISOString().slice(0, 10)}.aes.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function loadSessionFile(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_FILE_SIZE) {
      return reject(new Error(`File too large (max 10 MB).`));
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const envelope = JSON.parse(e.target.result);
        if (!envelope.cipher || !envelope.data) {
          throw new Error("This is not an encrypted session file");
        }
        if (envelope.iterations < 100000) {
          throw new Error("Encryption parameters too weak — file may be tampered");
        }
        resolve(envelope);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export async function decryptAndValidate(envelope, password) {
  const data = await decryptSession(envelope, password);

  if (data.schemaVersion !== SESSION_SCHEMA_VERSION) {
    throw new Error(`Incompatible version.`);
  }
  if (!Array.isArray(data.records) || !Array.isArray(data.aligned)) {
    throw new Error("Invalid session structure.");
  }
  if (data.records.length > MAX_RECORDS) {
    throw new Error(`Too many records (max ${MAX_RECORDS}).`);
  }
  if (data.aligned.length > MAX_ALIGNED) {
    throw new Error(`Too many controls (max ${MAX_ALIGNED}).`);
  }
  if (data.integrity) {
    const expected = await computeHash(data);
    if (data.integrity !== expected) {
      throw new Error("⚠️ Integrity check failed. File was tampered with.");
    }
  }
  return data;
}
