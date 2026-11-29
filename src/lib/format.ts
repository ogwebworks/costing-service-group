export const usd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

/** Signed deviation of the estimate from the bid, in percent of the bid. */
export const deviationPct = (estimate: number, bid: number) => ((estimate - bid) / bid) * 100;

export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;

export const yearsSince = (year: number) => new Date().getFullYear() - year;
