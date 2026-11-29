import { describe, expect, it } from "vitest";
import { costTotals, normaliseWeights, progressBetween, unitEconomics, weightedTotals } from "./calc";

describe("normaliseWeights", () => {
  it("scales weights to add up to 1", () => {
    expect(normaliseWeights([1, 3])).toEqual([0.25, 0.75]);
  });

  it("counts every criterion the same when no weight is positive", () => {
    expect(normaliseWeights([0, -2])).toEqual([0.5, 0.5]);
    expect(normaliseWeights([])).toEqual([]);
  });
});

describe("weightedTotals", () => {
  it("treats a missing score as zero", () => {
    expect(weightedTotals([1, 1], [{ scores: [10, 10] }, { scores: [10] }])).toEqual([10, 5]);
  });
});

describe("progressBetween", () => {
  it("stays between 0 and 1", () => {
    expect(progressBetween(0, 50, 100)).toBe(0.5);
    expect(progressBetween(0, 150, 100)).toBe(1);
    expect(progressBetween(0, -5, 100)).toBe(0);
  });

  it("is done once a target equal to the start is reached", () => {
    expect(progressBetween(5, 5, 5)).toBe(1);
    expect(progressBetween(5, 4, 5)).toBe(0);
  });
});

describe("costTotals", () => {
  it("adds low and high estimates", () => {
    expect(costTotals([{ high: 5, low: 2 }, { high: 7, low: 3 }])).toEqual({ high: 12, low: 5 });
  });
});

describe("unitEconomics", () => {
  it("works out margin, lifetime and payback", () => {
    const result = unitEconomics({ cac: 100, churn: 5, cogs: 2, price: 12 });
    expect(result.margin).toBe(10);
    expect(result.marginPercent).toBeCloseTo(83.33, 1);
    expect(result.lifetimeMonths).toBe(20);
    expect(result.lifetimeValue).toBe(200);
    expect(result.ltvToCac).toBe(2);
    expect(result.paybackMonths).toBe(10);
  });

  it("gives null instead of dividing by zero", () => {
    expect(unitEconomics({ cac: 0, churn: 0, cogs: 0, price: 0 })).toMatchObject({ lifetimeMonths: null, ltvToCac: null, marginPercent: null, paybackMonths: null });
  });
});
