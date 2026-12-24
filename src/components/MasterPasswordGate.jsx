import { useState } from "react";

function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// Center + top brand shield icon
function BrandShield({ size = 72 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Compliance Dashboard logo"
    >
      {/* Shield */}
      <path
        d="M32 4 L56 12 V30 C56 44 46 54 32 60 C18 54 8 44 8 30 V12 L32 4 Z"
        fill="var(--accent)"
        opacity="0.15"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Lock body */}
      <rect
        x="24"
        y="30"
        width="16"
        height="14"
        rx="2"
        fill="var(--accent)"
      />
      {/* Lock shackle */}
      <path
        d="M27 30 V25 C27 22 29 20 32 20 C35 20 37 22 37 25 V30"
        stroke="var(--accent)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Keyhole */}
      <circle cx="32" cy="36" r="1.5" fill="var(--panel)" />
      <rect x="31.2" y="37" width="1.6" height="3" fill="var(--panel)" />
      {/* Checkmark */}
      <path
        d="M20 42 L26 48 L44 30"
        stroke="var(--accent)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function MasterPasswordGate({ onUnlock }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(!localStorage.getItem("cd_master_set") || !localStorage.getItem("cd_master_hash"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(password)
      );
      const hex = Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
      if (isFirstTime) {
        if (password.length < 12) throw new Error("Password must be at least 12 characters");
        if (password !== confirm) throw new Error("Passwords do not match");
        localStorage.setItem("cd_master_set", "1");
        localStorage.setItem("cd_master_hash", hex);
        onUnlock(password);
      } else {
        if (hex !== localStorage.getItem("cd_master_hash")) throw new Error("Incorrect password");
        onUnlock(password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleReset() {
    if (!window.confirm("Reset master password? You will need to set a new one. Saved sessions cannot be recovered.")) return;
    localStorage.removeItem("cd_master_set");
    localStorage.removeItem("cd_master_hash");
    setPassword("");
    setConfirm("");
    setError("");
    setIsFirstTime(true);
  }

  const inputStyle = {
    width: "100%",
    padding: "12px 44px 12px 12px",
    background: "var(--panel-2)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    color: "var(--text)",
    fontSize: 14,
    boxSizing: "border-box"
  };

  const eyeBtnStyle = {
    position: "absolute",
    right: 8,
    top: "50%",
    transform: "translateY(-50%)",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: 6,
    color: "var(--muted)",
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--bg)",
      fontFamily: "system-ui, -apple-system, sans-serif",
      padding: 20
    }}>
      <form onSubmit={handleSubmit} style={{
        background: "var(--panel)",
        padding: "40px 40px 32px",
        borderRadius: 12,
        border: "1px solid var(--border)",
        width: 440,
        maxWidth: "100%",
        boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
      }}>

        {/* ──────── Centered brand logo ──────── */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: 24
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 96,
            height: 96,
            borderRadius: 20,
            background: "var(--panel-2)",
            border: "1px solid var(--border)",
            marginBottom: 16
          }}>
            <BrandShield size={64} />
          </div>
          <h1 style={{
            fontSize: 22,
            margin: 0,
            color: "var(--text)",
            textAlign: "center",
            fontWeight: 700,
            letterSpacing: -0.3
          }}>
            Compliance Dashboard
          </h1>
          <div style={{
            fontSize: 11,
            color: "var(--muted)",
            textTransform: "uppercase",
            letterSpacing: 1.5,
            marginTop: 6,
            fontWeight: 600
          }}>
            Offline · Secure · Audited
          </div>
        </div>

        <p style={{
          color: "var(--muted)",
          fontSize: 13,
          marginBottom: 24,
          lineHeight: 1.5,
          textAlign: "center"
        }}>
          {isFirstTime
            ? "Set your master password. This protects all saved sessions and cannot be recovered."
            : "Enter your master password to unlock the dashboard."}
        </p>

        <div style={{ position: "relative", marginBottom: 12 }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder={isFirstTime ? "Choose a master password (min 12 chars)" : "Master password"}
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoFocus
            autoComplete={isFirstTime ? "new-password" : "current-password"}
            style={inputStyle}
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            style={eyeBtnStyle}
            title={showPassword ? "Hide password" : "Show password"}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>

        {isFirstTime && (
          <div style={{ position: "relative", marginBottom: 12 }}>
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm master password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              autoComplete="new-password"
              style={inputStyle}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(v => !v)}
              style={eyeBtnStyle}
              title={showConfirm ? "Hide password" : "Show password"}
              tabIndex={-1}
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              <EyeIcon open={showConfirm} />
            </button>
          </div>
        )}

        {error && (
          <div style={{
            color: "var(--danger)",
            fontSize: 12,
            marginBottom: 12,
            padding: 8,
            background: "rgba(239,68,68,0.1)",
            borderRadius: 4
          }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy || !password}
          style={{
            width: "100%",
            padding: 14,
            background: "var(--accent)",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 700,
            cursor: busy || !password ? "not-allowed" : "pointer",
            opacity: busy || !password ? 0.6 : 1
          }}
        >
          {busy ? "Verifying..." : isFirstTime ? "Set Password & Unlock" : "Unlock Dashboard"}
        </button>

        {!isFirstTime && (
          <button
            type="button"
            onClick={handleReset}
            style={{
              width: "100%",
              marginTop: 10,
              padding: "12px 14px",
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "transparent",
              color: "var(--muted)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            Reset Password
          </button>
        )}

        <p style={{
          color: "var(--muted)",
          fontSize: 11,
          marginTop: 16,
          lineHeight: 1.5,
          textAlign: "center"
        }}>
          ⚠️ Store this password in a password manager. It cannot be recovered.
        </p>
      </form>
    </div>
  );
}
