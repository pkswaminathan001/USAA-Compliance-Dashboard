export default function CompareStep({ progress, onBack, onRetry }) {
  const pct = progress?.pct ?? 0;
  const isError = !!progress?.error;
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 40, textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
      <h2 style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>
        {isError ? "⚠️ Comparison Failed" : "Running Comparison..."}
      </h2>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 24 }}>
        {progress?.label || "Preparing..."}
      </p>
      
      <div style={{ width: "100%", height: 8, background: "var(--panel-2)", borderRadius: 4, margin: "0 auto 20px", overflow: "hidden" }}>
        <div style={{ width: pct + "%", height: "100%", background: isError ? "var(--danger)" : "var(--accent)", borderRadius: 4, transition: "width 0.3s ease-out" }} />
      </div>
      
      <div style={{ fontSize: 32, fontWeight: 800, color: isError ? "var(--danger)" : "var(--accent)", marginBottom: 20 }}>
        {Math.round(pct)}%
      </div>
      
      {isError ? (
        <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
          <button onClick={onRetry} style={{ background: "var(--accent)", color: "var(--text)", border: "none", padding: "10px 20px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>Retry</button>
          <button onClick={onBack} style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", padding: "10px 20px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>Back to Upload</button>
        </div>
      ) : (
        <p style={{ color: "var(--muted)", fontSize: 12 }}>
          Extracting text and aligning controls across the uploaded years. Please wait...
        </p>
      )}
    </div>
  );
}
