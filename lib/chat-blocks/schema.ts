import { z } from "zod";
import { businessSchemas } from "./schemas/business";
import { calloutSchemas } from "./schemas/callouts";
import { codeSchemas } from "./schemas/code";
import { dataSchemas } from "./schemas/data";
import { diagramSchemas } from "./schemas/diagrams";
import { flowSchemas } from "./schemas/flow";
import { inputSchemas } from "./schemas/input";
import { layoutSchemas } from "./schemas/layout";
import { planningSchemas } from "./schemas/planning";
import { productSchemas } from "./schemas/product";
import { technicalSchemas } from "./schemas/technical";
import { textSchemas } from "./schemas/text";

/** Every block the model may write. This is the one source of truth: types, the renderer registry and the prompt all derive from it. */
const allSchemas = [
  ...textSchemas,
  ...calloutSchemas,
  ...dataSchemas,
  ...layoutSchemas,
  ...codeSchemas,
  ...diagramSchemas,
  ...planningSchemas,
  ...inputSchemas,
  ...productSchemas,
  ...technicalSchemas,
  ...businessSchemas,
  ...flowSchemas,
] as const;

/** Each block's own schema by type name, for tools that look at one block (the prompt, the tests). */
export const BLOCK_SCHEMAS: ReadonlyMap<string, (typeof allSchemas)[number]> = new Map(allSchemas.map((schema) => [schema.shape.type.value, schema]));

export const blockSchema = z.discriminatedUnion("type", [...allSchemas]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

/** All block type names, in the order of the specification. */
export const BLOCK_TYPES: readonly BlockType[] = allSchemas.map((schema) => schema.shape.type.value);

const known = new Set<string>(BLOCK_TYPES);

/** True when the name belongs to a block that exists. */
export function isBlockType(name: string): name is BlockType {
  return known.has(name);
}
