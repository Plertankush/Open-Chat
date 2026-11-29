import { z } from "zod";
import { base, count, lines, num, ref, rich, short, tone } from "./base";

/** A list item: plain text, or text with nested items (strings or the same shape, drawn to a maximum depth). */
const listItem = z.union([rich, z.object({ children: z.array(z.unknown()).max(40).optional(), text: rich })]);

/** Group A: text and structure. */
export const heading = z.object({
  ...base,
  level: count.min(1).max(6).optional(),
  numbered: z.boolean().optional(),
  text: short,
  type: z.literal("heading"),
});

export const paragraph = z.object({ ...base, text: rich, type: z.literal("paragraph") });

export const bulletList = z.object({ ...base, items: z.array(listItem).max(60), type: z.literal("bullet-list") });

export const numberedList = z.object({
  ...base,
  items: z.array(listItem).max(60),
  start: count.min(0).max(9999).optional(),
  type: z.literal("numbered-list"),
});

export const quote = z.object({ ...base, source: ref.optional(), text: rich, type: z.literal("quote") });

export const inlineCode = z.object({ ...base, code: short, copy: z.boolean().optional(), type: z.literal("inline-code") });

export const keyValueList = z.object({
  ...base,
  rows: z.array(z.object({ label: short, value: rich })).max(60),
  type: z.literal("key-value-list"),
});

export const divider = z.object({ ...base, label: short.optional(), type: z.literal("divider") });

/** Group J: headings, lists and text helpers. */
export const subheading = z.object({ ...base, text: rich, type: z.literal("subheading") });

export const eyebrow = z.object({ ...base, text: short, tone: tone.optional(), type: z.literal("eyebrow") });

export const titleBlock = z.object({
  ...base,
  meta: z.array(z.object({ label: short, value: short })).max(8).optional(),
  subtitle: rich.optional(),
  tags: z.array(short).max(12).optional(),
  title: short,
  type: z.literal("title-block"),
});

export const lead = z.object({ ...base, text: rich, type: z.literal("lead") });

export const definitionList = z.object({
  ...base,
  items: z.array(z.object({ definition: rich, term: short })).max(60),
  type: z.literal("definition-list"),
});

export const iconList = z.object({
  ...base,
  items: z.array(z.object({ icon: z.enum(["check", "cross", "warning", "info", "star"]), text: rich })).max(60),
  type: z.literal("icon-list"),
});

export const stepsList = z.object({
  ...base,
  steps: z
    .array(
      z.object({
        detail: rich.optional(),
        done: z.boolean().optional(),
        substeps: z.array(rich).max(20).optional(),
        title: short,
      })
    )
    .max(40),
  type: z.literal("steps-list"),
});

export const rankedList = z.object({
  ...base,
  items: z.array(z.object({ score: num.optional(), title: short, why: rich.optional() })).max(40),
  scoreLabel: short.optional(),
  type: z.literal("ranked-list"),
});

export const linkList = z.object({
  ...base,
  links: z.array(z.object({ href: z.string().max(2000), label: short, note: rich.optional() })).max(40),
  type: z.literal("link-list"),
});

export const tagList = z.object({
  ...base,
  tags: z.array(z.object({ label: short, tone: tone.optional() })).max(40),
  type: z.literal("tag-list"),
});

export const glossary = z.object({
  ...base,
  terms: z.array(z.object({ meaning: rich, see: z.array(short).max(8).optional(), term: short })).max(100),
  type: z.literal("glossary"),
});

export const faq = z.object({
  ...base,
  items: z.array(z.object({ answer: rich, question: short })).max(40),
  type: z.literal("faq"),
});

export const toc = z.object({ ...base, levels: z.union([z.literal(2), z.literal(3)]).optional(), type: z.literal("toc") });

export const tldr = z.object({ ...base, text: z.string().max(280), type: z.literal("tldr") });

export const keyTakeaways = z.object({ ...base, points: lines.max(5), type: z.literal("key-takeaways") });

export const footnotes = z.object({
  ...base,
  notes: z.array(z.object({ n: count, text: rich })).max(40),
  type: z.literal("footnotes"),
});

export const mathBlock = z.object({
  ...base,
  display: z.boolean().optional(),
  label: short.optional(),
  latex: z.string().max(2000),
  type: z.literal("math-block"),
});

export const textSchemas = [
  heading,
  paragraph,
  bulletList,
  numberedList,
  quote,
  inlineCode,
  keyValueList,
  divider,
  subheading,
  eyebrow,
  titleBlock,
  lead,
  definitionList,
  iconList,
  stepsList,
  rankedList,
  linkList,
  tagList,
  glossary,
  faq,
  toc,
  tldr,
  keyTakeaways,
  footnotes,
  mathBlock,
] as const;
