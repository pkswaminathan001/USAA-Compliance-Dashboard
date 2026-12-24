import { recordsToCSV, alignedToCSV, downloadCSV, downloadJSON } from "../lib/exporters";
import { logEvent } from "../lib/auditLog";

export default function ExportBar({ records, aligned }) {
  const ts = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      <button
        onClick={() => {
          downloadCSV(`records-${ts()}.csv`, recordsToCSV(records));
          logEvent("export", { kind: "records-csv", count: records.length });
        }}
        style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}
      >📄 Export Records CSV</button>
      <button
        onClick={() => {
          downloadCSV(`comparison-${ts()}.csv`, alignedToCSV(aligned));
          logEvent("export", { kind: "comparison-csv", count: aligned.length });
        }}
        style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}
      >📊 Export Comparison CSV</button>
      <button
        onClick={() => {
          downloadJSON(`full-${ts()}.json`, { records, aligned, exportedAt: new Date().toISOString() });
          logEvent("export", { kind: "full-json" });
        }}
        style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}
      >🗄️ Export Full JSON</button>
    </div>
  );
}
