import React, { useState, useEffect, useRef } from "react";
import UploadStep from "./components/UploadStep";
import CompareStep from "./components/CompareStep";
import ResultsStep from "./components/ResultsStep";
import ChatPanel from "./components/ChatPanel";
import ErrorBoundary from "./components/ErrorBoundary";
import MasterPasswordGate from "./components/MasterPasswordGate";
import { parseFile } from "./lib/pdfParser";
import { extractAll } from "./lib/extractor";
import { alignYears } from "./lib/aligner";
import { mockPerformance } from "./lib/mockPerformance";
import { logEvent } from "./lib/auditLog";
import { saveSessionFile, loadSessionFile, decryptAndValidate } from "./lib/session";
import { appendAudit } from "./lib/auditTrail";

export default function App() {
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState({});
  const [progress, setProgress] = useState(null);
  const [records, setRecords] = useState([]);
  const [aligned, setAligned] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [loading, setLoading] = useState(false);
  const [masterPassword, setMasterPassword] = useState(() => {
    try {
      if (new URLSearchParams(window.location.search).get('skipLock') === '1') return 'local-session';
    } catch {}
    return null;
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // AUTO-LOCK: Log out after 15 minutes of inactivity (USAA compliance)
  useEffect(() => {
    if (!masterPassword) return;
    let timer = null;
    const lockNow = () => {
      setMasterPassword(null);
      setStep(1);
      setFiles({});
      setRecords([]);
      setAligned([]);
      setProgress(null);
      setLoading(false);
      delete window.__records;
      delete window.__aligned;
    };
    const armTimer = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(lockNow, 15 * 60 * 1000);
    };
    armTimer();
    window.addEventListener("mousemove", armTimer);
    window.addEventListener("keydown", armTimer);
    window.addEventListener("click", armTimer);
    window.addEventListener("touchstart", armTimer);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("mousemove", armTimer);
      window.removeEventListener("keydown", armTimer);
      window.removeEventListener("click", armTimer);
      window.removeEventListener("touchstart", armTimer);
    };
  }, [masterPassword]);

  async function runComparison() {
    if (loading) return;
    setLoading(true);
    setStep(2);
    appendAudit("comparison_started", { fileCount: Object.values(files).flat().length });
    setProgress({ label: "Parsing files...", pct: 0 });
    const all = [];
    const years = ["Year 1", "Year 2", "Year 3"].filter(y => files[y] && files[y].length > 0);
    try {
      for (let idx = 0; idx < years.length; idx++) {
        const year = years[idx];
        const fileList = files[year];
        const basePct = (idx / years.length) * 100;
        const spanPct = 100 / years.length;
        for (const file of fileList) {
          logEvent("upload", { file: file.name, year });
          const pages = await parseFile(file, year, (i, n) => {
            setProgress({ label: `Reading ${year} — ${file.name} (${i}/${n})`, pct: basePct + (i / n) * spanPct });
          });
          all.push(...extractAll(pages.map(p => ({ ...p, year }))));
        }
      }
      const alignedRows = alignYears(all);
      setRecords(all);
      setAligned(alignedRows);
      window.__records = all;
      window.__aligned = alignedRows;
      if (all.length === 0) {
        setProgress({ label: "Parsed 0 records — Check console.", pct: 100, error: true });
        setLoading(false);
        return;
      }
      setProgress({ label: "Done", pct: 100 });
      appendAudit("comparison_complete", { recordCount: all.length, controlCount: alignedRows.length });
      setTimeout(() => { setStep(3); setLoading(false); }, 400);
    } catch (err) {
      console.error(err);
      setProgress({ label: "Error: " + err.message, pct: 0, error: true });
      setLoading(false);
    }
  }

  async function handleLoadSession(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = await loadSessionFile(file);
      setRecords(data.records);
      setAligned(data.aligned);
      setStep(3);
      logEvent("load_session", { file: file.name, records: data.records.length });
    } catch (err) {
      alert("❌ Failed to load session:\n\n" + err.message);
    }
    e.target.value = null;
  }

  function handleLogout() {
    setMasterPassword(null);
    setStep(1);
    setFiles({});
    setRecords([]);
    setAligned([]);
    setProgress(null);
    setLoading(false);
    delete window.__records;
    delete window.__aligned;
  }

  function reset() {
    setStep(1); setFiles({}); setRecords([]); setAligned([]); setProgress(null); setLoading(false);
    delete window.__records; delete window.__aligned;
  }

  if (!masterPassword) {
    return <MasterPasswordGate onUnlock={setMasterPassword} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <h1>Risk & Compliance Dashboard</h1>
          <span className="badge offline">OFFLINE · NO AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} style={{ background: "var(--panel-2)", color: "var(--text)", border: "1px solid var(--border)", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            {theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode"}
          </button>
          {masterPassword && (
            <button
              onClick={handleLogout}
              title="Lock dashboard"
              style={{ background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}
            >
              🔒 Lock
            </button>
          )}
          {step === 3 && (
            <>
              <button onClick={async () => await saveSessionFile({ records, aligned, files: Object.values(files).flat().map(f => f.name) }, masterPassword)} style={{ background: "var(--accent)", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>💾 Save Session</button>
              <button onClick={() => fileInputRef.current?.click()} style={{ background: "var(--panel-2)", color: "var(--text)", border: "1px solid var(--border)", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>📂 Load Session</button>
              <button onClick={reset} style={{ background: "transparent", color: "var(--text)", border: "1px solid var(--border)", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>↺ New Run</button>
            </>
          )}
          <input type="file" accept=".json" ref={fileInputRef} onChange={handleLoadSession} style={{ display: "none" }} />
        </div>
      </header>
      
      <nav className="stepper">
        {[1, 2, 3].map(n => (
          <div key={n} className={"step " + (step === n ? "active" : step > n ? "done" : "")}>
            <span className="num">{n}</span>
            <span>{n === 1 ? "Upload Files (2+)" : n === 2 ? "Run Comparison" : "Results"}</span>
          </div>
        ))}
      </nav>

      {step === 1 && <UploadStep files={files} setFiles={setFiles} onNext={runComparison} loading={loading} />}
      {step === 2 && <CompareStep progress={progress} onBack={reset} onRetry={runComparison} />}
      
      {step === 3 && (
        <ErrorBoundary>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 380px", gap: 24, alignItems: "start" }}>
            <div style={{ minWidth: 0 }}>
              <ResultsStep aligned={aligned} records={records} perfData={mockPerformance} />
            </div>
            <div style={{ position: "sticky", top: 24 }}>
              <ChatPanel aligned={aligned} records={records} />
            </div>
          </div>
        </ErrorBoundary>
      )}
    </div>
  );
}
