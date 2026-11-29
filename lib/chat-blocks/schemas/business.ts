import { z } from "zod";
import { base, num, rich, short } from "./base";

/** Group M: money and business. */
export const costEstimate = z.object({
  ...base,
  currency: z.string().max(8),
  items: z.array(z.object({ high: num, low: num, name: short, note: short.optional(), unit: short.optional() })).max(60),
  period: short.optional(),
  type: z.literal("cost-estimate"),
});

export const pricingTiers = z.object({
  ...base,
  tiers: z
    .array(z.object({ features: z.array(short).max(20), highlight: z.boolean().optional(), name: short, period: short, price: short }))
    .min(1)
    .max(5),
  type: z.literal("pricing-tiers"),
});

export const featureMatrix = z.object({
  ...base,
  columns: z.array(short).min(1).max(6),
  rows: z.array(z.object({ feature: short, values: z.array(z.union([z.boolean(), z.string()])).max(6) })).max(60),
  type: z.literal("feature-matrix"),
});

export const canvasBoard = z.object({
  ...base,
  cells: z.array(z.object({ id: z.string().max(40), items: z.array(rich).max(12), title: short })).max(12),
  layout: z.enum(["lean", "bmc", "vpc", "custom"]),
  type: z.literal("canvas-board"),
});

export const unitEconomics = z.object({
  ...base,
  cac: num,
  churn: num,
  cogs: num,
  currency: z.string().max(8),
  price: num,
  type: z.literal("unit-economics"),
});

export const businessSchemas = [costEstimate, pricingTiers, featureMatrix, canvasBoard, unitEconomics] as const;
