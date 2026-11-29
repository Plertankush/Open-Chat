import { z } from "zod";
import { base, count, lines, level, num, priority, ref, rich, short } from "./base";

const id = z.string().max(60);
const item = z.object({ note: short.optional(), title: short });

/** Group K: product and planning. */
export const ideaCard = z.object({
  ...base,
  audience: rich,
  name: short,
  oneLiner: rich,
  problem: rich,
  status: z.enum(["raw", "explored", "validated", "planning"]),
  type: z.literal("idea-card"),
  value: rich,
});

export const personaCard = z.object({
  ...base,
  context: rich.optional(),
  frustrations: z.array(short).max(10),
  goals: z.array(short).max(10),
  name: short,
  quote: rich.optional(),
  role: short,
  type: z.literal("persona-card"),
});

export const userStoryCard = z.object({
  ...base,
  acceptance: z.array(short).max(20),
  asA: short,
  estimate: short.optional(),
  iWant: short,
  priority: priority.optional(),
  soThat: short,
  storyId: id.optional(),
  type: z.literal("user-story-card"),
});

export const requirementCard = z.object({
  ...base,
  acceptance: rich,
  description: rich,
  priority,
  reqId: id,
  requirementType: z.enum(["functional", "non-functional"]).optional(),
  status: short.optional(),
  title: short,
  type: z.literal("requirement-card"),
});

export const swot = z.object({
  ...base,
  opportunities: lines,
  strengths: lines,
  threats: lines,
  type: z.literal("swot"),
  weaknesses: lines,
});

export const moscowBoard = z.object({
  ...base,
  could: z.array(item).max(30),
  must: z.array(item).max(30),
  should: z.array(item).max(30),
  type: z.literal("moscow-board"),
  wont: z.array(item).max(30),
});

export const impactEffortMatrix = z.object({
  ...base,
  items: z.array(z.object({ effort: count.min(1).max(5), impact: count.min(1).max(5), title: short })).max(30),
  type: z.literal("impact-effort-matrix"),
});

export const weightedScorecard = z.object({
  ...base,
  criteria: z.array(z.object({ name: short, weight: num })).min(1).max(12),
  options: z.array(z.object({ name: short, scores: z.array(num).max(12) })).min(1).max(8),
  scale: num.optional(),
  type: z.literal("weighted-scorecard"),
});

export const okr = z.object({
  ...base,
  keyResults: z.array(z.object({ current: num, start: num, target: num, text: short })).max(10),
  objective: short,
  period: short.optional(),
  type: z.literal("okr"),
});

export const metricDefinition = z.object({
  ...base,
  cadence: short.optional(),
  formula: short,
  meaning: rich,
  name: short,
  owner: short.optional(),
  source: short,
  target: short.optional(),
  type: z.literal("metric-definition"),
});

export const competitorCard = z.object({
  ...base,
  name: short,
  positioning: rich,
  pricing: short.optional(),
  sources: z.array(ref).max(10).optional(),
  strengths: lines,
  type: z.literal("competitor-card"),
  url: z.string().max(2000).optional(),
  weaknesses: lines,
});

export const evidenceCard = z.object({
  ...base,
  claim: rich,
  confidence: level,
  evidence: lines,
  sources: z.array(ref).max(10).optional(),
  type: z.literal("evidence-card"),
});

export const raciMatrix = z.object({
  ...base,
  roles: z.array(short).min(1).max(10),
  tasks: z.array(z.object({ assignments: z.array(z.enum(["R", "A", "C", "I", ""])).max(10), name: short })).max(40),
  type: z.literal("raci-matrix"),
});

export const productSchemas = [
  ideaCard,
  personaCard,
  userStoryCard,
  requirementCard,
  swot,
  moscowBoard,
  impactEffortMatrix,
  weightedScorecard,
  okr,
  metricDefinition,
  competitorCard,
  evidenceCard,
  raciMatrix,
] as const;
