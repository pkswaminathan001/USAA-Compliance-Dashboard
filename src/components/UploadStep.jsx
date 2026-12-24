import { useState } from "react";
import { Upload, FileText, CheckCircle2, X, AlertTriangle } from "lucide-react";

const YEARS = ["Year 1", "Year 2", "Year 3"];
const YEAR_HINTS = { "Year 1": /(year[\s_-]*1\b|y1\b|2023)/i, "Year 2": /(year[\s_-]*2\b|y2\b|2024)/i, "Year 3": /(year[\s_-]*3\b|y3\b|2025)/i };

function guessYear(name) {
  for (const y of YEARS) if (YEAR_HINTS[y].test(name)) return y;
  return null;
}
function fmtSize(b) {
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(0) + " KB";
  return (b / 1048576).toFixed(1) + " MB";
}

export default function UploadStep({ files, setFiles, onNext, loading = false }) {
  const [hover, setHover] = useState(null);
  const [msg, setMsg] = useState("");

  function accept(year, fileList) {
    if (!fileList || fileList.length === 0) return;
    const all = Array.from(fileList);
    const legacy = all.filter(f => /\.ppt$/i.test(f.name));
    const valid = all.filter(f => /\.(pdf|pptx)$/i.test(f.name));
    const notes = [];
    if (legacy.length) notes.push("Old .ppt cannot be read offline. Open it in PowerPoint and Save As .pptx: " + legacy.map(f => f.name).join(", "));
    if (!valid.length && !legacy.length) notes.push("Only .pdf and .pptx files are allowed.");
    setFiles(prev => {
      const existing = prev[year] || [];
      const fresh = valid.filter(f => !existing.some(e => e.name === f.name && e.size === f.size));
      if (valid.length > fresh.length) notes.push("Duplicate file skipped.");
      setMsg(notes.join(" "));
      return fresh.length ? { ...prev, [year]: [...existing, ...fresh] } : prev;
    });
  }

  function onDrop(e, year) { e.preventDefault(); setHover(null); accept(year, e.dataTransfer.files); }
  function clear(year) { setFiles(prev => { const c = { ...prev }; delete c[year]; return c; }); }
  function removeOne(year, idx) {
    setFiles(prev => {
      const left = (prev[year] || []).filter((_, i) => i !== idx);
      const c = { ...prev };
      if (left.length) c[year] = left; else delete c[year];
      return c;
    });
  }

  const filled = YEARS.filter(y => files[y] && files[y].length > 0);
  const ready = filled.length >= 2;

  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 30 }}>
      <h2 style={{ margin: "0 0 8px 0", fontSize: 20, color: "var(--text)" }}>Step 1 — Upload Files</h2>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>
        Drop <strong>PDF or PPTX files</strong> for each year (text-based PDFs only). Upload at least 2 years to compare. All files are parsed locally — nothing leaves your machine.
      </p>

      {msg && (
        <div role="alert" style={{ display: "flex", gap: 8, alignItems: "flex-start", background: "rgba(245,158,11,0.12)", border: "1px solid var(--warn)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--text)", marginBottom: 16 }}>
          <AlertTriangle size={16} color="var(--warn)" style={{ flexShrink: 0, marginTop: 1 }} /> <span>{msg}</span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {YEARS.map(year => {
          const yearFiles = files[year] || [];
          const isFilled = yearFiles.length > 0;
          return (
            <div key={year}
              onDragOver={e => { e.preventDefault(); setHover(year); }}
              onDragLeave={() => setHover(null)}
              onDrop={e => onDrop(e, year)}
              style={{
                position: "relative",
                border: "2px dashed " + (hover === year ? "var(--accent)" : isFilled ? "var(--success)" : "var(--border)"),
                borderRadius: 12, padding: 18, textAlign: "center",
                background: hover === year ? "rgba(59,130,246,0.08)" : isFilled ? "rgba(16,185,129,0.05)" : "var(--panel-2)",
                minHeight: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.2s"
              }}>
              <div style={{ fontSize: 12, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{year}</div>

              {isFilled ? (
                <>
                  <button onClick={() => clear(year)} title="Clear all" aria-label={"Clear all files for " + year}
                    style={{ position: "absolute", top: 8, right: 8, background: "transparent", border: "none", color: "var(--muted)", cursor: "pointer" }}><X size={14} /></button>
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 6, maxHeight: 170, overflowY: "auto" }}>
                    {yearFiles.map((f, i) => {
                      const guess = guessYear(f.name);
                      const mismatch = guess && guess !== year;
                      return (
                        <div key={f.name + i} style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--panel)", border: "1px solid " + (mismatch ? "var(--warn)" : "var(--border)"), borderRadius: 8, padding: "6px 8px", textAlign: "left" }}>
                          <FileText size={16} color="var(--success)" style={{ flexShrink: 0 }} />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 12, color: "var(--text)", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
                            <div style={{ fontSize: 10, color: mismatch ? "var(--warn)" : "var(--muted)" }}>
                              {fmtSize(f.size)}{mismatch ? " · name suggests " + guess : ""}
                            </div>
                          </div>
                          <button onClick={() => removeOne(year, i)} aria-label={"Remove " + f.name}
                            style={{ background: "transparent", border: "none", color: "var(--muted)", cursor: "pointer", padding: 2 }}><X size={14} /></button>
                        </div>
                      );
                    })}
                  </div>
                  <label style={{ color: "var(--accent)", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                    + Add more
                    <input type="file" multiple accept=".pdf,.pptx" hidden onChange={e => { accept(year, e.target.files); e.target.value = ""; }} />
                  </label>
                  <CheckCircle2 size={18} color="var(--success)" />
                </>
              ) : (
                <>
                  <Upload size={28} color="var(--muted)" />
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Drag & drop or</div>
                  <label style={{ color: "var(--accent)", cursor: "pointer", fontSize: 13, fontWeight: 600, textDecoration: "underline" }}>
                    📁 Pick files
                    <input type="file" multiple accept=".pdf,.pptx" hidden onChange={e => { accept(year, e.target.files); e.target.value = ""; }} />
                  </label>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 24 }}>
        <button disabled={!ready || loading} onClick={onNext}
          style={{
            background: ready ? "var(--accent)" : "var(--panel-2)",
            color: ready ? "#ffffff" : "var(--muted)",
            border: "1px solid " + (ready ? "var(--accent)" : "var(--border)"),
            padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 700,
            cursor: ready ? "pointer" : "not-allowed",
            boxShadow: ready ? "0 2px 8px rgba(37,99,235,0.35)" : "none", transition: "all 0.2s"
          }}>
          Next: Start Comparison →
        </button>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          {ready ? `✅ ${filled.length}/3 years ready — click to compare` : `Upload at least 2 years (${filled.length}/3 ready)`}
        </span>
      </div>
    </div>
  );
}
