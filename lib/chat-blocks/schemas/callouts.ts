import { z } from "zod";
import { base, level, lines, rich, short, tone } from "./base";

/** Group B: callouts and decisions. */
export const callout = z.object({
  ...base,
  body: rich,
  icon: z.enum(["info", "warning", "check", "idea", "lock"]).optional(),
  tone: tone.optional(),
  type: z.literal("callout"),
});

export const infoBlock = z.object({ ...base, body: rich, title: short, type: z.literal("info-block") });

export const warningBlock = z.object({
  ...base,
  body: rich,
  severity: z.enum(["caution", "critical"]).optional(),
  title: short,
  type: z.literal("warning-block"),
});

export const decision = z.object({
  ...base,
  answer: rich.optional(),
  date: short.optional(),
  owner: short.optional(),
  question: short,
  reasons: lines.optional(),
  status: z.enum(["open", "decided"]),
  type: z.literal("decision"),
});

export const recommendation = z.object({
  ...base,
  because: lines,
  confidence: level.optional(),
  next: rich.optional(),
  summary: rich,
  tradeoffs: lines.optional(),
  type: z.literal("recommendation"),
});

export const prosCons = z.object({
  ...base,
  cons: lines,
  pros: lines,
  subject: short,
  type: z.literal("pros-cons"),
});

export const assumptions = z.object({
  ...base,
  items: z.array(z.object({ risk: level.optional(), text: rich, validated: z.boolean().optional() })).max(60),
  type: z.literal("assumptions"),
});

export const openQuestions = z.object({
  ...base,
  items: z.array(z.object({ blocking: z.boolean().optional(), owner: short.optional(), question: rich })).max(60),
  type: z.literal("open-questions"),
});

export const calloutSchemas = [
  callout,
  infoBlock,
  warningBlock,
  decision,
  recommendation,
  prosCons,
  assumptions,
  openQuestions,
] as const;
