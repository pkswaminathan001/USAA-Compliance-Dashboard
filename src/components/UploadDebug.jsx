import { useState, useEffect } from "react";
export default function UploadDebug({ files }) {
  if (!files) return null;
  return (
    <div style={{ padding: 8, background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 4, fontSize: 11, marginBottom: 8 }}>
      <b>🐛 Upload State:</b>{" "}
      {Object.entries(files).map(([year, arr]) => 
        `${year}: ${Array.isArray(arr) ? arr.length : 1} file(s)`
      ).join(" · ")}
    </div>
  );
}
