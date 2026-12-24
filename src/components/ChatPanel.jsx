import { useMemo, useState, useRef, useEffect } from "react";

const fmtINR = (n) => {
  const num = Number(n) || 0;
  if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)}Cr`;
  if (num >= 1e5) return `₹${(num / 1e5).toFixed(2)}L`;
  return `₹${num.toLocaleString("en-IN")}`;
};

export default function ChatPanel({ records = [], aligned = [], alignedRows, rawRecords }) {
  const _aligned = aligned.length ? aligned : (alignedRows || []);
  const _records = records.length ? records : (rawRecords || []);
  const [q, setQ] = useState("");
  const [messages, setMessages] = useState([
    { role: "bot", text: "👋 Hi! I'm your file assistant. I answer strictly from your uploaded audit PDFs and cite pages. Try a suggestion below or type your question." }
  ]);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const rows = useMemo(() => {
    const a = Array.isArray(_aligned) ? _aligned : [];
    return a.map((r) => {
      const yr = r.years || Object.keys(r.amounts || {});
      return {
        control: r.control,
        trend: r.trend,
        severityY3: r.severityY3 || (r.severities && r.severities[yr[2]]) || "Unknown",
        amountY1: Number(r.amountY1) || 0,
        amountY2: Number(r.amountY2) || 0,
        amountY3: Number(r.amountY3) || 0,
        pageY1: r.pageY1,
        pageY2: r.pageY2,
        pageY3: r.pageY3,
      };
    });
  }, [aligned]);

  const suggestions = [
    "how many risks in Year 3?",
    "top risks",
    "new risks",
    "which controls escalated",
    "what resolved",
    "total exposure",
    "help",
  ];

  const answer = (question) => {
    const ql = question.toLowerCase().trim();
    const cite = (r, yearKey = "amountY3", pageKey = "pageY3", label = "Year 3") => {
      const pg = r[pageKey] && r[pageKey] !== "—" ? ` (${label} p.${r[pageKey]})` : "";
      return `${r.control} — ${fmtINR(r[yearKey])}${pg}`;
    };

    if (ql === "help" || ql.includes("what can you")) {
      return [
        `I can answer questions about **${rows.length} controls** across 3 audit years:`,
        "",
        "• *how many risks in Year 1 / Year 2 / Year 3*",
        "• *top risks / top 5 risks*",
        "• *new risks / what's new in Year 3*",
        "• *which controls escalated*",
        "• *what resolved / improved*",
        "• *total exposure (per year + delta)*",
        "• *exposure for &lt;control name&gt;*",
        "• *page / source* — shows page citations for a control",
      ].join("\n");
    }

    const yearMatch = ql.match(/year\s*([123])/i);
    const year = yearMatch ? Number(yearMatch[1]) : 3;
    const amtKey = `amountY${year}`;
    const pgKey = `pageY${year}`;

    // How many risks in Year X
    if (/how many.*risk|risk.*count|number of risk/i.test(ql)) {
      const filtered = rows.filter(r => (r[amtKey] || 0) > 0);
      if (filtered.length === 0) return `No risks with exposure in Year ${year}.`;
      return `**${filtered.length} risk(s) in Year ${year}** — ` +
        filtered.map(r => cite(r, amtKey, pgKey, `Year ${year}`)).join(", ");
    }

    // Top risks
    if (/top\s*\d*\s*risk|highest.*risk|biggest.*risk/i.test(ql)) {
      const nMatch = ql.match(/top\s*(\d+)/);
      const n = nMatch ? Number(nMatch[1]) : 5;
      const sorted = [...rows].filter(r => (r[amtKey] || 0) > 0)
        .sort((a, b) => (b[amtKey] || 0) - (a[amtKey] || 0)).slice(0, n);
      if (sorted.length === 0) return `No exposure in Year ${year}.`;
      return sorted.map((r, i) => `${i + 1}. **${cite(r, amtKey, pgKey, `Year ${year}`)}**`).join("\n");
    }

    // New risks
    if (/new.*risk|what.*new|new in year/i.test(ql)) {
      const newRows = rows.filter(r => r.trend === "New in Year 3" && (r.amountY3 || 0) > 0);
      if (newRows.length === 0) return "No new risks with exposure in Year 3.";
      return newRows.map((r, i) => `${i + 1}. **${cite(r, "amountY3", "pageY3", "Year 3")}** — new in Year 3`).join("\n");
    }

    // Escalated
    if (/escalat|deteriorat|grew|increase/i.test(ql)) {
      const esc = rows.filter(r => r.trend === "Escalated");
      if (esc.length === 0) return "No escalated controls.";
      return `**${esc.length} escalated control(s):**\n` + esc.map(r =>
        `• **${r.control}** — Y1 ${fmtINR(r.amountY1)} → Y3 ${fmtINR(r.amountY3)} (${r.trend})`
      ).join("\n");
    }

    // Resolved / improved
    if (/resolv|remediat|closed|fixed/i.test(ql)) {
      const res = rows.filter(r => r.trend === "Resolved" || r.trend === "Improved");
      if (res.length === 0) return "No resolved/improved controls.";
      return `**${res.length} resolved/improved:**\n` + res.map(r =>
        `• **${r.control}** — ${r.trend}`
      ).join("\n");
    }

    // Total exposure
    if (/total\s*exposure|total\s*₹|overall\s*exposure/i.test(ql)) {
      const y1 = rows.reduce((s, r) => s + (r.amountY1 || 0), 0);
      const y2 = rows.reduce((s, r) => s + (r.amountY2 || 0), 0);
      const y3 = rows.reduce((s, r) => s + (r.amountY3 || 0), 0);
      const delta = y3 - y1;
      return [
        "**Total exposure:**",
        `- Year 1: **${fmtINR(y1)}**`,
        `- Year 2: **${fmtINR(y2)}**`,
        `- Year 3: **${fmtINR(y3)}**`,
        `- Delta (Y3 − Y1): **${delta >= 0 ? "+" : ""}${fmtINR(Math.abs(delta))}**`,
      ].join("\n");
    }

    // Single control lookup
    const lowerRows = rows.map(r => ({ r, name: r.control.toLowerCase() }));
    const matched = lowerRows.find(({ name }) => ql.includes(name));
    if (matched) {
      const r = matched.r;
      const pg = r.pageY3 && r.pageY3 !== "—" ? ` (Year 3 p.${r.pageY3})` : "";
      return `**${r.control}**\n- Y1: ${fmtINR(r.amountY1)}\n- Y2: ${fmtINR(r.amountY2)}\n- Y3: ${fmtINR(r.amountY3)}${pg}\n- Trend: ${r.trend}\n- Severity Y3: ${r.severityY3}`;
    }

    return "I don't have an answer for that. Try **help** to see what I can answer.";
  };

  const handleAsk = async (text) => {
    const question = (text ?? q).trim();
    if (!question) return;
    const userMsg = { role: "user", text: question };
    setMessages(prev => [...prev, userMsg]);
    setQ("");

    // Try local LLM (/api/ai) first — falls back to rule-based if unavailable
    try {
      const isStatic = window.location.hostname.endsWith("github.io");
      const res = isStatic ? { ok: false } : await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, aligned: rows })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.answer) {
          setMessages(prev => [...prev, { role: "bot", text: data.answer }]);
          return;
        }
      }
    } catch (e) { /* ignore, fall back */ }

    setMessages(prev => [...prev, { role: "bot", text: answer(question) }]);
  };

  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", height: "100%", minHeight: 480 }}>
      <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 10, color: "var(--text)" }}>💬 Ask the Files</div>
      <div ref={listRef} style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, marginBottom: 10, paddingRight: 4 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === "user" ? "flex-end" : "flex-start",
            background: m.role === "user" ? "var(--accent)" : "var(--panel-2)",
            color: m.role === "user" ? "#ffffff" : "var(--text)",
            padding: "8px 12px", borderRadius: 10, fontSize: 12, lineHeight: 1.5,
            maxWidth: "88%", whiteSpace: "pre-wrap",
            border: m.role === "bot" ? "1px solid var(--border)" : "none",
            fontWeight: m.role === "user" ? 600 : 500,
          }}>{m.text}</div>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {suggestions.map(s => (
          <button key={s} onClick={() => handleAsk(s)} style={{
            background: "var(--panel-2)", border: "1px solid var(--border)",
            color: "var(--muted)", padding: "4px 10px", borderRadius: 14,
            fontSize: 11, cursor: "pointer", fontWeight: 600,
          }}>{s}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleAsk(); }}
          placeholder="Ask a question…"
          style={{
            flex: 1, padding: "8px 12px", borderRadius: 8,
            border: "1px solid var(--border)", background: "var(--panel-2)",
            color: "var(--text)", fontSize: 12, outline: "none"
          }}
        />
        <button onClick={() => handleAsk()} style={{
          background: "var(--accent)", color: "#ffffff", border: "none",
          padding: "8px 14px", borderRadius: 8, cursor: "pointer",
          fontWeight: 700, fontSize: 13
        }}>↗</button>
      </div>
    </div>
  );
}
