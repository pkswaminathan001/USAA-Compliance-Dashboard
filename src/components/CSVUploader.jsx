import { useState } from 'react';
import { Upload, X, CheckCircle2, Download, Info, ChevronDown, ChevronRight } from 'lucide-react';
import { parseCSVText } from '../lib/dataSource';

export default function CSVUploader({ onUpload, currentSource, taskCount }) {
  const [fileName, setFileName] = useState(null);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  async function handleFile(file) {
    if (!file || !file.name.endsWith('.csv')) {
      setError('Only .csv files accepted');
      return;
    }
    try {
      const text = await file.text();
      const tasks = parseCSVText(text);
      if (!tasks.length) { setError('CSV is empty or malformed'); return; }
      setFileName(file.name);
      setError(null);
      onUpload(tasks);
    } catch (e) { setError(e.message); }
  }

  const sourceLabels = {
    empty: 'No data loaded',
    upload: '✓ Custom file uploaded',
    folder: '✓ Loaded from app folder',
    pdf: '⚠ Estimated from PDF owner tags',
    none: 'Not loaded',
  };

  // If CSV loaded from folder or upload → hide most of card
  const hasData = currentSource === 'folder' || currentSource === 'upload';
  const hasEstimated = currentSource === 'pdf';

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            📊 Performance Data
            <span className="badge neutral" style={{ fontSize: 10, fontWeight: 500 }}>{sourceLabels[currentSource] || 'Not loaded'}</span>
            {taskCount > 0 && <span className="muted small">({taskCount} tasks)</span>}
          </h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            {hasData
              ? 'SLA and team metrics are ready.'
              : hasEstimated
                ? 'Estimated from PDF tags — for precise numbers, upload the CSV.'
                : 'Required for SLA and team performance metrics.'}
          </p>
        </div>
        <button className="ghost" onClick={() => setExpanded(!expanded)} title="Show details">
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Only expand full content when user clicks */}
      {expanded && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {/* Template download */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button className="ghost" onClick={async () => {
              try {
                const res = await fetch('/performance-template.csv');
                if (!res.ok) throw new Error('Template not found');
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'performance-template.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              } catch (err) {
                alert('Download failed: ' + err.message);
              }
            }} style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
              <Download size={12} /> Download template
            </button>
            <label className="primary" style={{ padding: '8px 14px', borderRadius: 6, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
              <Upload size={12} /> Upload CSV
              <input type="file" accept=".csv" hidden onChange={e => handleFile(e.target.files[0])} />
            </label>
          </div>

          {/* File name if uploaded */}
          {fileName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginBottom: 12 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
              <span>{fileName}</span>
              <button className="ghost" onClick={() => { setFileName(null); onUpload(null); }} style={{ padding: 2 }}>
                <X size={12} />
              </button>
            </div>
          )}

          {/* Drop zone */}
          <div
            className="dropzone"
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
            style={{ minHeight: 70, padding: 16 }}
          >
            <div className="dz-hint">Drop .csv here or click "Upload CSV" above</div>
          </div>

          {/* Required columns */}
          <div style={{ marginTop: 12, background: 'var(--bg)', borderRadius: 6, padding: 10, fontSize: 11 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, color: 'var(--muted)' }}>
              <Info size={10} /> <b>Required columns:</b>
            </div>
            <code style={{ fontSize: 10, color: 'var(--muted)' }}>
              employee, team, severity, status, createdAt, resolvedAt, reopened, taskId, control
            </code>
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>⚠ {error}</p>}

          {/* Priority hint (small) */}
          <p className="muted small" style={{ marginTop: 8, fontSize: 10 }}>
            Priority: uploaded file → app folder → PDF owner tags
          </p>
        </div>
      )}

      {/* Empty state — always visible but minimal */}
      {!expanded && !hasData && (
        <div style={{ marginTop: 8 }}>
          <button className="primary" onClick={() => setExpanded(true)} style={{ fontSize: 12, padding: '6px 12px' }}>
            + Add performance data
          </button>
        </div>
      )}
    </div>
  );
}
