export function financialBreakdown(aligned) {
  const penaltyY1 = aligned.reduce((s, r) => s + (r.control === 'Penalty' ? r.amountY1 : 0), 0);
  const penaltyY2 = aligned.reduce((s, r) => s + (r.control === 'Penalty' ? r.amountY2 : 0), 0);
  const penaltyY3 = aligned.reduce((s, r) => s + (r.control === 'Penalty' ? r.amountY3 : 0), 0);

  const totalY1 = aligned.reduce((s, r) => s + r.amountY1, 0);
  const totalY2 = aligned.reduce((s, r) => s + r.amountY2, 0);
  const totalY3 = aligned.reduce((s, r) => s + r.amountY3, 0);

  const pctChange = (a, b) => {
    if (a === 0 && b === 0) return null;
    if (a === 0 && b > 0) return 'New';
    if (a > 0 && b === 0) return -100;
    return Math.round(((b - a) / a) * 100);
  };

  return {
    penalty: {
      y1: penaltyY1, y2: penaltyY2, y3: penaltyY3,
      changeY1toY3: penaltyY3 - penaltyY1,
      pctChangeY1toY3: pctChange(penaltyY1, penaltyY3),
      // Add 2-year comparisons
      changeY1toY2: penaltyY2 - penaltyY1,
      changeY2toY3: penaltyY3 - penaltyY2,
    },
    totalExposure: {
      y1: totalY1, y2: totalY2, y3: totalY3,
      changeY1toY3: totalY3 - totalY1,
      pctChangeY1toY3: pctChange(totalY1, totalY3),
      changeY1toY2: totalY2 - totalY1,
      changeY2toY3: totalY3 - totalY2,
    },
    note: 'Penalty change is not a change in total financial exposure. These are separate concepts.',
  };
}
