import { z } from "zod";
import { base, count, lines, rich, short } from "./base";

/** Group N (conversation flow) and the `map` block from group I. */
export const handoffSummary = z.object({
  ...base,
  contents: z.array(z.object({ count: count.min(0).optional(), included: z.boolean(), label: short })).max(30),
  from: z.enum(["ask", "plan", "artifact"]),
  notes: rich.optional(),
  type: z.literal("handoff-summary"),
});

export const planProgress = z.object({
  ...base,
  sections: z.array(z.object({ name: short, status: z.enum(["empty", "draft", "reviewed", "approved"]) })).max(30),
  type: z.literal("plan-progress"),
});

export const promptBlock = z.object({
  ...base,
  context: z.array(short).max(20).optional(),
  prompt: z.string().max(20_000),
  target: z.enum(["claude-code", "cursor", "codex", "other"]),
  title: short,
  type: z.literal("prompt-block"),
});

export const confidenceNote = z.object({
  ...base,
  assumed: lines,
  known: lines,
  type: z.literal("confidence-note"),
  unknown: lines,
});

export const mapBlock = z.object({
  ...base,
  markers: z.array(z.object({ label: short, lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) })).max(50),
  type: z.literal("map"),
});

export const flowSchemas = [handoffSummary, planProgress, promptBlock, confidenceNote, mapBlock] as const;
