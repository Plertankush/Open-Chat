import type { z } from "zod";

/**
 * Reads the zod schemas of the blocks, so the model prompt and the tests are derived from `schema.ts` and cannot drift from it.
 * `sampleValue` builds a valid example; `describeType` writes a short, human-readable shape.
 */

type Def = { type: string } & Record<string, unknown>;
type Introspectable = { _zod: { def: Def; bag?: Record<string, unknown> } };

const parts = (schema: z.ZodType) => (schema as unknown as Introspectable)._zod;
const defOf = (schema: z.ZodType): Def => parts(schema).def;
const child = (def: Def, key: string) => def[key] as z.ZodType;

const HEX_COLOR = "#336699";

type Constraints = { maximum?: number; minimum?: number; patterns: Set<RegExp> };

/**
 * The limits of a string, number or array: its smallest and largest value or length, and its patterns.
 * Zod keeps these in `bag` in some versions and only in the list of checks in others, so both are read.
 */
function constraintsOf(schema: z.ZodType): Constraints {
  const { bag = {}, def } = parts(schema);
  const result: Constraints = {
    maximum: typeof bag.maximum === "number" ? bag.maximum : undefined,
    minimum: typeof bag.minimum === "number" ? bag.minimum : undefined,
    patterns: new Set((bag.patterns as ReadonlySet<RegExp> | undefined) ?? []),
  };
  const raise = (value: number) => {
    result.minimum = result.minimum === undefined ? value : Math.max(result.minimum, value);
  };
  const lower = (value: number) => {
    result.maximum = result.maximum === undefined ? value : Math.min(result.maximum, value);
  };
  for (const check of (def.checks as { _zod?: { def: Def }; def?: Def }[] | undefined) ?? []) {
    const info = (check._zod?.def ?? check.def ?? check) as Record<string, unknown>;
    switch (info.check) {
      case "min_length":
        raise(Number(info.minimum));
        break;
      case "max_length":
        lower(Number(info.maximum));
        break;
      case "greater_than":
        raise(Number(info.value) + (info.inclusive === false ? 1 : 0));
        break;
      case "less_than":
        lower(Number(info.value) - (info.inclusive === false ? 1 : 0));
        break;
      case "string_format":
        if (info.pattern instanceof RegExp) {
          result.patterns.add(info.pattern);
        }
        break;
      default:
        break;
    }
  }
  return result;
}

/** The text a string field must start with to match its pattern, for the few patterns the schemas use. */
function patternSample(patterns: ReadonlySet<RegExp>): string {
  const [pattern] = [...patterns];
  if (pattern?.source.includes("0-9a-fA-F]{6}")) {
    return HEX_COLOR;
  }
  throw new Error(`No sample for the pattern ${pattern}`);
}

export type SampleOptions = {
  /** Also fill the optional fields (a "full" block). Without it only required fields are written. */
  optional?: boolean;
};

/** A valid value for the schema. Arrays get one item when their items can be built, so nested shapes are exercised too. */
export function sampleValue(schema: z.ZodType, options: SampleOptions = {}): unknown {
  const def = defOf(schema);
  switch (def.type) {
    case "string": {
      const { minimum, patterns } = constraintsOf(schema);
      if (patterns.size > 0) {
        return patternSample(patterns);
      }
      return "x".repeat(Math.max(1, Number(minimum ?? 1)));
    }
    case "number": {
      const { maximum, minimum } = constraintsOf(schema);
      const value = Math.max(minimum ?? 1, 1);
      return maximum === undefined ? value : Math.min(value, maximum);
    }
    case "boolean":
      return true;
    case "null":
      return null;
    case "unknown":
    case "any":
      return {};
    case "literal":
      return (def.values as unknown[])[0];
    case "enum":
      return Object.values(def.entries as Record<string, unknown>)[0];
    case "optional":
    case "nullable":
    case "default":
    case "readonly":
      return sampleValue(child(def, "innerType"), options);
    case "pipe":
      return sampleValue(child(def, "in"), options);
    case "union":
      return sampleValue((def.options as z.ZodType[])[0], options);
    case "record":
      return {};
    case "array": {
      const element = child(def, "element");
      const count = Math.max(Number(constraintsOf(schema).minimum ?? 0), defOf(element).type === "unknown" ? 0 : 1);
      return Array.from({ length: count }, () => sampleValue(element, options));
    }
    case "object":
      return sampleObject(def.shape as Record<string, z.ZodType>, options);
    default:
      throw new Error(`No sample for schema type "${def.type}"`);
  }
}

const isOptional = (schema: z.ZodType) => ["optional", "default"].includes(defOf(schema).type);

function sampleObject(shape: Record<string, z.ZodType>, options: SampleOptions): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(shape)) {
    if (options.optional || !isOptional(field)) {
      result[key] = sampleValue(field, options);
    }
  }
  return result;
}

/** One field of a block, for the prompt and for choosing which field an invalid test example breaks. */
export type FieldInfo = { name: string; optional: boolean; type: string };

/** A short shape such as `text`, `a | b | c`, `[text]` or `{label: text, value?: number}`. */
export function describeType(schema: z.ZodType): string {
  const def = defOf(schema);
  switch (def.type) {
    case "string":
      return "text";
    case "number":
      return "number";
    case "boolean":
      return "true/false";
    case "null":
      return "null";
    case "unknown":
    case "any":
      return "any";
    case "literal":
      return (def.values as unknown[]).map((value) => JSON.stringify(value)).join(" | ");
    case "enum":
      return Object.values(def.entries as Record<string, unknown>).map((value) => JSON.stringify(value)).join(" | ");
    case "optional":
    case "nullable":
    case "default":
    case "readonly":
      return describeType(child(def, "innerType"));
    case "pipe":
      return describeType(child(def, "in"));
    case "union":
      return [...new Set((def.options as z.ZodType[]).map(describeType))].join(" | ");
    case "record":
      return "{key: value}";
    case "array":
      return `[${describeType(child(def, "element"))}]`;
    case "object":
      return `{${fieldsOf(schema).map((field) => `${field.name}${field.optional ? "?" : ""}: ${field.type}`).join(", ")}}`;
    default:
      return def.type;
  }
}

/** The fields of an object schema, in the order they are written. */
export function fieldsOf(schema: z.ZodType): FieldInfo[] {
  const shape = defOf(schema).shape as Record<string, z.ZodType> | undefined;
  return Object.entries(shape ?? {}).map(([name, field]) => ({ name, optional: isOptional(field), type: describeType(field) }));
}

/** The kind of a field's schema (`string`, `array`, `enum`, ...), looking through `optional`. */
export function kindOf(schema: z.ZodType): string {
  const def = defOf(schema);
  return ["optional", "nullable", "default", "readonly"].includes(def.type) ? kindOf(child(def, "innerType")) : def.type;
}
