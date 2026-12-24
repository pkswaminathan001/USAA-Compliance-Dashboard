import React from 'react';

export default function Sparkline({ values, width = 60, height = 18 }) {
  if (!values || values.length === 0) return null;
  
  const max = Math.max(...values, 1);
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * width;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {values.map((v, i) => {
        const x = (i / (values.length - 1 || 1)) * width;
        const y = height - (v / max) * height;
        return <circle key={i} cx={x} cy={y} r="2" fill="var(--card)" stroke="var(--primary)" strokeWidth="1.5" />;
      })}
    </svg>
  );
}
