const money = n => n ? '₹' + Number(n).toLocaleString('en-IN') : '—';

export function answer(question, alignedRows, rawRecords) {
  const q = question.toLowerCase().trim();

  // 1. HELP
  if (q.includes('help')) {
    return {
      text: `I am your Compliance AI. I answer strictly from the uploaded documents.\n\nTry asking me:\n• "What are the top 3 risks?"\n• "Show me escalated items"\n• "What was resolved?"\n• "What is new in Year 3?"\n• "How much is the total penalty?"`,
      citations: []
    };
  }

  // 2. TOP RISKS
  if (q.includes('top') || q.includes('highest') || q.includes('biggest')) {
    // Sort by max amount across all 3 years
    const getMax = r => Math.max(r.amountY1 || 0, r.amountY2 || 0, r.amountY3 || 0);
    const top = [...alignedRows].sort((a, b) => getMax(b) - getMax(a)).filter(r => getMax(r) > 0).slice(0, 3);
    
    if (top.length === 0) return { text: "No financial risks found in the current data.", citations: [] };
    return {
      text: `Here are the top financial risks:\n\n` + top.map((r, i) => {
        const max = getMax(r);
        const year = r.amountY3 === max ? 'Year 3' : r.amountY2 === max ? 'Year 2' : 'Year 1';
        return `${i+1}. **${r.control}** — ${money(max)} (${year})`;
      }).join('\n'),
      citations: top.map(r => `p.${r.pageY3 !== '—' ? r.pageY3 : r.pageY2 !== '—' ? r.pageY2 : r.pageY1}`)
    };
  }

  // 3. ESCALATED ITEMS
  if (q.includes('escalat') || q.includes('worsen') || q.includes('increase')) {
    const esc = alignedRows.filter(r => r.trend === 'Escalated');
    if (esc.length === 0) return { text: "✅ Good news — no items were escalated between Year 1 and Year 3.", citations: [] };
    return {
      text: `🔴 **${esc.length} items escalated:**\n\n` + esc.map(r => {
        const y2 = r.amountY2 > 0 ? `Y2 ${money(r.amountY2)}` : 'Y2 —';
        return `• **${r.control}** — ${y2} → Y3 ${money(r.amountY3)}`;
      }).join('\n'),
      citations: esc.map(r => `p.${r.pageY3}`)
    };
  }

  // 4. RESOLVED ITEMS
  if (q.includes('resolv') || q.includes('closed') || q.includes('fixed')) {
    const res = alignedRows.filter(r => r.trend === 'Resolved');
    if (res.length === 0) return { text: "No items are marked as Resolved in the current data.", citations: [] };
    return {
      text: `🟢 **${res.length} items resolved:**\n\n` + res.map(r => `• **${r.control}** — Closed in Year 3`).join('\n'),
      citations: res.map(r => `p.${r.pageY1}`)
    };
  }

  // 5. NEW ITEMS
  if (q.includes('new') || q.includes('emerged')) {
    const newItems = alignedRows.filter(r => r.trend === 'New in Year 3');
    if (newItems.length === 0) return { text: "No new risks appeared in Year 3.", citations: [] };
    return {
      text: `🟠 **${newItems.length} new risks emerged in Year 3:**\n\n` + newItems.map(r => `• **${r.control}** — ${money(r.amountY3)}`).join('\n'),
      citations: newItems.map(r => `p.${r.pageY3}`)
    };
  }

  // 6. FINANCIAL / PENALTY TOTAL
  if (q.includes('penalty') || q.includes('total') || q.includes('financial') || q.includes('exposure')) {
    const totalY1 = alignedRows.reduce((s, r) => s + (r.amountY1 || 0), 0);
    const totalY3 = alignedRows.reduce((s, r) => s + (r.amountY3 || 0), 0);
    const delta = totalY3 - totalY1;
    const pct = totalY1 > 0 ? ((delta / totalY1) * 100).toFixed(0) : 'N/A';
    
    return {
      text: `💰 **Financial Exposure Summary:**\n\n• Year 1 Total: ${money(totalY1)}\n• Year 3 Total: ${money(totalY3)}\n• Change: **${money(delta)}** (${delta > 0 ? '▲' : '▼'} ${pct}%)\n\nThis is calculated across ${alignedRows.length} aligned findings.`,
      citations: alignedRows.filter(r => r.amountY3 > 0).map(r => `p.${r.pageY3}`).slice(0, 5)
    };
  }

  // 7. FALLBACK (Search by keyword)
  const keywordHits = alignedRows.filter(r => 
    (r.control || '').toLowerCase().includes(q) || 
    (r.topic || '').toLowerCase().includes(q)
  );
  
  if (keywordHits.length > 0) {
    return {
      text: `I found ${keywordHits.length} matching records for "${question}":\n\n` + keywordHits.slice(0, 5).map(r => `• **${r.control}** — ${r.trend} (${money(r.amountY3)})`).join('\n'),
      citations: keywordHits.map(r => `p.${r.pageY3}`).slice(0, 5)
    };
  }

  // 8. DEFAULT
  return {
    text: `I couldn't find a specific match for that. Try asking me:\n• "What are the top 3 risks?"\n• "What is the total penalty?"\n• "What was escalated?"`,
    citations: []
  };
}
