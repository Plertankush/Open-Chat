import { z } from "zod";

/** Shared pieces every block schema is built from. */

export const tone = z.enum(["neutral", "info", "success", "warning", "danger"]);
export type Tone = z.infer<typeof tone>;

export const status = z.enum(["todo", "doing", "done", "blocked"]);
export type Status = z.infer<typeof status>;

export const level = z.enum(["low", "medium", "high"]);
export const priority = z.enum(["P0", "P1", "P2"]);

/** Inline Markdown only: bold, italic, code and links. */
export const rich = z.string().max(4000);
export const short = z.string().max(300);
export const num = z.coerce.number();
export const count = z.coerce.number().int();

export const ref = z.object({ href: z.string().max(2000).optional(), label: short });
export type Ref = z.infer<typeof ref>;

/** Child blocks. Each child is checked on its own when it is drawn, so one bad child never hides the rest. */
export const childBlocks = z.array(z.unknown()).max(40);

/** Fields every block may carry. A schema overrides one of them when it needs it to be required. */
export const base = {
  caption: z.string().max(500).optional(),
  id: z.string().max(80).optional(),
  title: z.string().max(300).optional(),
};

/** A short list of rich lines. */
export const lines = z.array(rich).max(60);
