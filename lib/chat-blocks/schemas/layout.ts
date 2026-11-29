import { z } from "zod";
import { base, childBlocks, rich, short, tone } from "./base";

/** A card as used alone and inside a card grid. */
export const cardData = z.object({
  badge: short.optional(),
  body: rich.optional(),
  href: z.string().max(2000).optional(),
  meta: z.array(short).max(8).optional(),
  title: short,
});

/** Group D: cards and layout. Child blocks are validated when drawn. */
export const card = z.object({ ...base, ...cardData.shape, type: z.literal("card") });

export const cardGrid = z.object({
  ...base,
  cards: z.array(cardData).max(24),
  columns: z.union([z.literal(2), z.literal(3)]).optional(),
  type: z.literal("card-grid"),
});

export const columns = z.object({
  ...base,
  columns: z.array(childBlocks).min(1).max(4),
  type: z.literal("columns"),
});

export const tabs = z.object({
  ...base,
  tabs: z.array(z.object({ blocks: childBlocks, label: short })).min(1).max(8),
  type: z.literal("tabs"),
});

export const accordion = z.object({
  ...base,
  items: z.array(z.object({ blocks: childBlocks, open: z.boolean().optional(), title: short })).max(30),
  single: z.boolean().optional(),
  type: z.literal("accordion"),
});

export const expandable = z.object({
  ...base,
  blocks: childBlocks,
  open: z.boolean().optional(),
  summary: short,
  type: z.literal("expandable"),
});

export const group = z.object({ ...base, blocks: childBlocks, tone: tone.optional(), type: z.literal("group") });

export const layoutSchemas = [card, cardGrid, columns, tabs, accordion, expandable, group] as const;
