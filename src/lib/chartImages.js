// Render a small SVG-based chart as PNG via canvas, for embedding in Excel
// No external chart lib — pure inline SVG string → data URL.
export function barChartDataURL(values, labels, title) {
  const w = 480, h = 300;
  const pad = { top: 40, right: 20, bottom: 60, left: 60 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(...values, 1);

  const barW = plotW / (values.length * 1.5);
  const gap = (plotW - barW * values.length) / (values.length + 1);

  let bars = '';
  values.forEach((v, i) => {
    const barH = (v / max) * plotH;
    const x = pad.left + gap + i * (barW + gap);
    const y = pad.top + plotH - barH;
    const color = ['#1E3A8A', '#D97706', '#DC2626', '#16A34A', '#7C3AED'][i % 5];
    bars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="${color}" rx="3"/>`;
    bars += `<text x="${x + barW/2}" y="${y - 8}" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="#333">${v}</text>`;
    bars += `<text x="${x + barW/2}" y="${pad.top + plotH + 20}" text-anchor="middle" font-family="Arial" font-size="11" fill="#666">${labels[i]}</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="#FFFFFF"/>
    <text x="${w/2}" y="24" text-anchor="middle" font-family="Arial" font-size="16" font-weight="bold" fill="#1E3A8A">${title}</text>
    <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}" stroke="#999" stroke-width="1"/>
    <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="#999" stroke-width="1"/>
    ${bars}
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

export function pieChartDataURL(values, labels, title) {
  const w = 480, h = 320;
  const cx = 160, cy = 180, r = 110;
  const total = values.reduce((s, v) => s + v, 0) || 1;
  const colors = ['#1E3A8A', '#D97706', '#DC2626', '#16A34A', '#7C3AED', '#0891B2', '#9333EA', '#EA580C', '#059669', '#2563EB'];
  let angle = -Math.PI / 2;
  let slices = '';
  let legend = '';
  values.forEach((v, i) => {
    const frac = v / total;
    const sweep = frac * 2 * Math.PI;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep);
    const y2 = cy + r * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    slices += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z" fill="${colors[i % colors.length]}"/>`;
    legend += `<rect x="310" y="${60 + i * 22}" width="14" height="14" fill="${colors[i % colors.length]}"/>`;
    legend += `<text x="330" y="${72 + i * 22}" font-family="Arial" font-size="11" fill="#333">${labels[i]} (${v})</text>`;
    angle += sweep;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="#FFFFFF"/>
    <text x="${w/2}" y="24" text-anchor="middle" font-family="Arial" font-size="16" font-weight="bold" fill="#1E3A8A">${title}</text>
    ${slices}${legend}
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}
