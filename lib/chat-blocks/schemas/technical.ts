import { z } from "zod";
import { base, count, rich, short } from "./base";

/** Group L: technical and design. */
export const adr = z.object({
  ...base,
  alternatives: rich.optional(),
  consequences: rich,
  context: rich,
  decision: rich,
  status: z.enum(["proposed", "accepted", "superseded"]),
  title: short,
  type: z.literal("adr"),
});

export const techStack = z.object({
  ...base,
  layers: z.array(z.object({ alternatives: z.array(short).max(8).optional(), choice: short, name: short, why: rich })).max(20),
  type: z.literal("tech-stack"),
});

export const apiEndpoint = z.object({
  ...base,
  auth: short.optional(),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  params: z.array(z.object({ description: short.optional(), name: short, required: z.boolean().optional(), type: short })).max(30).optional(),
  path: short,
  request: z.string().max(10_000).optional(),
  responses: z.array(z.object({ example: z.string().max(10_000).optional(), status: count })).max(10),
  summary: rich,
  type: z.literal("api-endpoint"),
});

export const schemaTable = z.object({
  ...base,
  columns: z
    .array(z.object({ key: z.enum(["pk", "fk", "unique"]).optional(), name: short, note: short.optional(), nullable: z.boolean().optional(), type: short }))
    .max(80),
  indexes: z.array(short).max(20).optional(),
  name: short,
  type: z.literal("schema-table"),
});

export const envVars = z.object({
  ...base,
  type: z.literal("env-vars"),
  vars: z.array(z.object({ example: short.optional(), name: short, purpose: short, required: z.boolean() })).max(60),
});

export const userJourneyMap = z.object({
  ...base,
  persona: short,
  stages: z
    .array(
      z.object({
        actions: z.array(short).max(10),
        emotion: count.min(-2).max(2),
        name: short,
        opportunities: z.array(short).max(10),
        painPoints: z.array(short).max(10),
        thoughts: z.array(short).max(10),
      })
    )
    .max(10),
  type: z.literal("user-journey-map"),
});

export const wireframe = z.object({
  ...base,
  device: z.enum(["phone", "tablet", "desktop"]),
  regions: z
    .array(
      z.object({
        h: count.min(1).max(100),
        kind: z.enum(["header", "nav", "card", "list", "button", "input", "image", "text"]),
        label: short,
        w: count.min(1).max(100),
        x: count.min(0).max(100),
        y: count.min(0).max(100),
      })
    )
    .max(60),
  type: z.literal("wireframe"),
});

export const colorPalette = z.object({
  ...base,
  colors: z.array(z.object({ hex: z.string().regex(/^#[0-9a-fA-F]{6}$/), name: short, role: short.optional() })).max(24),
  type: z.literal("color-palette"),
});

export const typeSpecimen = z.object({
  ...base,
  fonts: z.array(z.object({ family: short, role: short, sizes: z.array(count.min(8).max(96)).max(10), weight: count.min(100).max(900).optional() })).max(6),
  type: z.literal("type-specimen"),
});

export const beforeAfter = z.object({
  ...base,
  after: rich,
  before: rich,
  label: short.optional(),
  type: z.literal("before-after"),
});

export const linkCard = z.object({
  ...base,
  description: rich.optional(),
  site: short,
  title: short,
  type: z.literal("link-card"),
  url: z.string().max(2000),
});

export const technicalSchemas = [
  adr,
  techStack,
  apiEndpoint,
  schemaTable,
  envVars,
  userJourneyMap,
  wireframe,
  colorPalette,
  typeSpecimen,
  beforeAfter,
  linkCard,
] as const;
