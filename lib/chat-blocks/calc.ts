/** Small pure calculations the blocks show. The model sends inputs; the numbers are always worked out here. */

/** Weights scaled so they add up to 1. When no weight is positive, every criterion counts the same. */
export function normaliseWeights(weights: readonly number[]): number[] {
  const positive = weights.map((weight) => Math.max(0, weight));
  const sum = positive.reduce((total, weight) => total + weight, 0);
  if (sum <= 0) {
    return weights.map(() => (weights.length > 0 ? 1 / weights.length : 0));
  }
  return positive.map((weight) => weight / sum);
}

/** Weighted total of each option on the same scale as its scores. A missing score counts as zero. */
export function weightedTotals(weights: readonly number[], options: readonly { scores: readonly number[] }[]): number[] {
  const normal = normaliseWeights(weights);
  return options.map((option) => normal.reduce((total, weight, index) => total + weight * (option.scores[index] ?? 0), 0));
}

/** Progress from `start` to `target`, between 0 and 1. A target equal to the start is done once reached. */
export function progressBetween(start: number, current: number, target: number): number {
  if (target === start) {
    return current >= target ? 1 : 0;
  }
  return Math.min(1, Math.max(0, (current - start) / (target - start)));
}

/** Sum of the low and the high estimate. */
export function costTotals(items: readonly { low: number; high: number }[]): { low: number; high: number } {
  return items.reduce((total, item) => ({ high: total.high + item.high, low: total.low + item.low }), { high: 0, low: 0 });
}

export type UnitEconomics = {
  margin: number;
  marginPercent: number | null;
  lifetimeMonths: number | null;
  lifetimeValue: number | null;
  ltvToCac: number | null;
  paybackMonths: number | null;
};

/** Per-customer economics. `churn` is the share of customers lost each month, in percent. */
export function unitEconomics(input: { price: number; cogs: number; cac: number; churn: number }): UnitEconomics {
  const margin = input.price - input.cogs;
  const lifetimeMonths = input.churn > 0 ? 100 / input.churn : null;
  const lifetimeValue = lifetimeMonths === null ? null : margin * lifetimeMonths;
  return {
    lifetimeMonths,
    lifetimeValue,
    ltvToCac: lifetimeValue !== null && input.cac > 0 ? lifetimeValue / input.cac : null,
    margin,
    marginPercent: input.price > 0 ? (margin / input.price) * 100 : null,
    paybackMonths: margin > 0 ? input.cac / margin : null,
  };
}
