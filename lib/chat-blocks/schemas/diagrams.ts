import { z } from "zod";
import { base, short } from "./base";

const id = z.string().max(60);

/** Group F: diagrams. The structured ones are turned into Mermaid by `to-mermaid.ts`. */
export const mermaidDiagram = z.object({ ...base, source: z.string().max(20_000), type: z.literal("mermaid-diagram") });

export const flowchart = z.object({
  ...base,
  direction: z.enum(["TB", "LR"]).optional(),
  edges: z.array(z.object({ from: id, label: short.optional(), to: id })).max(120),
  nodes: z.array(z.object({ id, label: short, shape: z.enum(["box", "round", "decision", "start"]).optional() })).max(80),
  type: z.literal("flowchart"),
});

export const architectureDiagram = z.object({
  ...base,
  components: z
    .array(
      z.object({
        group: id.optional(),
        id,
        kind: z.enum(["client", "api", "database", "queue", "service", "external"]),
        label: short,
      })
    )
    .max(60),
  groups: z.array(z.object({ id, label: short })).max(12).optional(),
  links: z.array(z.object({ from: id, label: short.optional(), to: id })).max(120),
  type: z.literal("architecture-diagram"),
});

export const erDiagram = z.object({
  ...base,
  entities: z
    .array(
      z.object({
        fields: z.array(z.object({ key: z.enum(["pk", "fk"]).optional(), name: short, type: short })).max(60),
        name: id,
      })
    )
    .max(40),
  relations: z.array(z.object({ from: id, kind: z.enum(["one-to-one", "one-to-many", "many-to-many"]), label: short.optional(), to: id })).max(80),
  type: z.literal("er-diagram"),
});

export const sequenceDiagram = z.object({
  ...base,
  actors: z.array(short).min(2).max(12),
  messages: z.array(z.object({ from: short, kind: z.enum(["call", "reply"]).optional(), text: short, to: short })).max(80),
  type: z.literal("sequence-diagram"),
});

export const stateDiagram = z.object({
  ...base,
  initial: id.optional(),
  states: z.array(id).max(40),
  transitions: z.array(z.object({ from: id, on: short.optional(), to: id })).max(100),
  type: z.literal("state-diagram"),
});

export const classDiagram = z.object({
  ...base,
  classes: z.array(z.object({ fields: z.array(short).max(40), methods: z.array(short).max(40), name: id })).max(30),
  relations: z.array(z.object({ from: id, kind: z.enum(["inherits", "uses", "contains"]), to: id })).max(60),
  type: z.literal("class-diagram"),
});

export const swimlane = z.object({
  ...base,
  lanes: z.array(short).min(1).max(8),
  steps: z.array(z.object({ id, label: short, lane: short, next: z.array(id).max(6).optional() })).max(60),
  type: z.literal("swimlane"),
});

/** `children` hold the same shape and are drawn to a maximum depth. */
export const mindmapBranch = z.object({ children: z.array(z.unknown()).max(30).optional(), label: short });

export const mindmap = z.object({
  ...base,
  branches: z.array(mindmapBranch).max(30),
  root: short,
  type: z.literal("mindmap"),
});

export const dependencyGraph = z.object({
  ...base,
  edges: z.array(z.object({ from: id, to: id })).max(120),
  nodes: z.array(z.object({ id, label: short, status: z.enum(["todo", "doing", "done", "blocked"]).optional() })).max(60),
  type: z.literal("dependency-graph"),
});

export const diagramSchemas = [
  mermaidDiagram,
  flowchart,
  architectureDiagram,
  erDiagram,
  sequenceDiagram,
  stateDiagram,
  classDiagram,
  swimlane,
  mindmap,
  dependencyGraph,
] as const;
