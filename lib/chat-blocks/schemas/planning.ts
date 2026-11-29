import { z } from "zod";
import { base, count, priority, rich, short, status } from "./base";

const id = z.string().max(60);

/** A work item as used by task lists and boards. */
export const task = z.object({
  due: short.optional(),
  id: id.optional(),
  owner: short.optional(),
  priority: priority.optional(),
  status,
  title: short,
});

/** Groups G and parts of K: planning and progress. */
export const timeline = z.object({
  ...base,
  events: z.array(z.object({ date: short, detail: rich.optional(), status: status.optional(), title: short })).max(60),
  type: z.literal("timeline"),
});

export const roadmap = z.object({
  ...base,
  phases: z
    .array(
      z.object({
        goals: z.array(short).max(12),
        items: z.array(z.object({ status, title: short })).max(40),
        name: short,
        period: short.optional(),
      })
    )
    .max(12),
  type: z.literal("roadmap"),
});

export const checklist = z.object({
  ...base,
  items: z.array(z.object({ done: z.boolean().optional(), id: id.optional(), text: rich })).max(100),
  type: z.literal("checklist"),
});

export const taskList = z.object({ ...base, tasks: z.array(task).max(100), type: z.literal("task-list") });

export const kanbanBoard = z.object({
  ...base,
  columns: z.array(z.object({ name: short, tasks: z.array(task).max(60) })).max(8),
  type: z.literal("kanban-board"),
});

export const stepTracker = z.object({
  ...base,
  current: count.min(0).optional(),
  steps: z.array(z.object({ label: short, status })).max(30),
  type: z.literal("step-tracker"),
});

export const gantt = z.object({
  ...base,
  items: z
    .array(
      z.object({
        dependsOn: z.array(id).max(10).optional(),
        end: short,
        id,
        label: short,
        start: short,
        status: status.optional(),
      })
    )
    .max(60),
  type: z.literal("gantt"),
});

export const milestoneCard = z.object({
  ...base,
  date: short,
  deliverables: z.array(short).max(20),
  exitCriteria: z.array(short).max(20),
  status,
  title: short,
  type: z.literal("milestone-card"),
});

export const changelog = z.object({
  ...base,
  releases: z
    .array(
      z.object({
        added: z.array(rich).max(40).optional(),
        changed: z.array(rich).max(40).optional(),
        date: short.optional(),
        fixed: z.array(rich).max(40).optional(),
        removed: z.array(rich).max(40).optional(),
        version: short,
      })
    )
    .max(30),
  type: z.literal("changelog"),
});

export const nextSteps = z.object({
  ...base,
  steps: z.array(z.object({ due: short.optional(), owner: short.optional(), title: rich, why: rich.optional() })).max(30),
  type: z.literal("next-steps"),
});

export const planningSchemas = [
  timeline,
  roadmap,
  checklist,
  taskList,
  kanbanBoard,
  stepTracker,
  gantt,
  milestoneCard,
  changelog,
  nextSteps,
] as const;
