import { z } from "zod";
import { base, count, num, rich, short, status, tone } from "./base";

/** Group C: data and numbers. */
export const table = z.object({
  ...base,
  columns: z.array(z.object({ align: z.enum(["left", "center", "right"]).optional(), key: short, label: short })).max(20),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))).max(200),
  type: z.literal("table"),
});

export const comparisonTable = z.object({
  ...base,
  criteria: z
    .array(z.object({ label: short, values: z.array(rich).max(8), winner: count.min(0).optional() }))
    .max(40),
  highlight: count.min(0).optional(),
  options: z.array(short).max(8),
  type: z.literal("comparison-table"),
});

export const statCards = z.object({
  ...base,
  stats: z
    .array(
      z.object({
        delta: short.optional(),
        hint: short.optional(),
        label: short,
        trend: z.enum(["up", "down", "flat"]).optional(),
        value: short,
      })
    )
    .max(12),
  type: z.literal("stat-cards"),
});

export const chart = z.object({
  ...base,
  kind: z.enum(["bar", "line", "area", "pie", "scatter"]),
  series: z
    .array(z.object({ name: short, points: z.array(z.object({ x: z.union([z.string(), z.number()]), y: num })).max(200) }))
    .max(8),
  type: z.literal("chart"),
  unit: short.optional(),
  xLabel: short.optional(),
  yLabel: short.optional(),
});

export const progress = z.object({
  ...base,
  label: short,
  max: num,
  type: z.literal("progress"),
  unit: short.optional(),
  value: num,
});

export const scoreMeter = z.object({
  ...base,
  bands: z.array(z.object({ tone, upTo: num })).max(6).optional(),
  label: short,
  scale: num,
  score: num,
  type: z.literal("score-meter"),
});

export const statusIndicator = z.object({
  ...base,
  detail: rich.optional(),
  label: short,
  state: z.union([status, z.enum(["ok", "degraded", "down"])]),
  type: z.literal("status-indicator"),
});

export const riskMatrix = z.object({
  ...base,
  risks: z
    .array(z.object({ impact: count.min(1).max(5), likelihood: count.min(1).max(5), mitigation: rich.optional(), title: short }))
    .max(30),
  type: z.literal("risk-matrix"),
});

export const dataSchemas = [table, comparisonTable, statCards, chart, progress, scoreMeter, statusIndicator, riskMatrix] as const;
