// AES-256-GCM encryption for session files using native Web Crypto
const PBKDF2_ITERATIONS = 600000;
const SALT_LEN = 16;
const IV_LEN = 12;

async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptSession(payload, password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const key = await deriveKey(password, salt);
  const data = enc.encode(JSON.stringify(payload));

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );

  // Encode as base64 for portability
  const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));

  return {
    version: 1,
    kdf: "PBKDF2-SHA256",
    iterations: PBKDF2_ITERATIONS,
    cipher: "AES-256-GCM",
    salt: b64(salt),
    iv: b64(iv),
    data: b64(ciphertext)
  };
}

export async function decryptSession(envelope, password) {
  if (envelope.version !== 1 || envelope.cipher !== "AES-256-GCM") {
    throw new Error("Unsupported encryption envelope version");
  }
  const b64dec = (str) => Uint8Array.from(atob(str), c => c.charCodeAt(0));
  const salt = b64dec(envelope.salt);
  const iv = b64dec(envelope.iv);
  const ciphertext = b64dec(envelope.data);

  const key = await deriveKey(password, salt);

  let plaintext;
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    );
  } catch {
    throw new Error("Incorrect password or file was tampered with");
  }

  const dec = new TextDecoder();
  return JSON.parse(dec.decode(plaintext));
}
