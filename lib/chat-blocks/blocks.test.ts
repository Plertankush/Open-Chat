import { describe, expect, it } from "vitest";
import { kindOf, sampleValue } from "./introspect";
import { MAX_BLOCK_CHARS, MAX_BLOCKS_PER_REPLY, parseBlock, splitSegments, validateBlock } from "./parse";
import { buildBlocksPrompt } from "./prompt";
import { BLOCK_SCHEMAS, BLOCK_TYPES } from "./schema";

/** A value no text, number, list, option or yes/no field accepts. */
const WRONG = { notAValidValue: true };

const KINDS_THAT_REJECT_WRONG = new Set(["string", "number", "boolean", "enum", "array"]);

/** The data of a valid block (without `type`), with only required fields or with every field. */
function sample(type: string, optional: boolean): Record<string, unknown> {
  const schema = BLOCK_SCHEMAS.get(type);
  if (!schema) {
    throw new Error(`No schema for ${type}`);
  }
  const { type: _ignored, ...data } = sampleValue(schema, { optional }) as Record<string, unknown>;
  return data;
}

/** The same data with one field made wrong, preferring a required field. `null` if the block has no field that can be wrong. */
function broken(type: string): Record<string, unknown> | null {
  const schema = BLOCK_SCHEMAS.get(type);
  const full = sample(type, true);
  const required = sample(type, false);
  const candidates = Object.keys(full).filter((key) => key !== "type" && KINDS_THAT_REJECT_WRONG.has(kindOf(schema?.shape[key as keyof typeof schema.shape] as never)));
  const key = candidates.find((name) => name in required) ?? candidates[0];
  return key ? { ...full, [key]: WRONG } : null;
}

describe("every block type", () => {
  it("has 122 types, none repeated", () => {
    expect(BLOCK_TYPES).toHaveLength(122);
    expect(new Set(BLOCK_TYPES).size).toBe(BLOCK_TYPES.length);
  });

  describe.each(BLOCK_TYPES)("%s", (type) => {
    it("accepts a block with only its required fields", () => {
      expect(validateBlock(type, sample(type, false)).status).toBe("ok");
    });

    it("accepts a block with every field", () => {
      expect(validateBlock(type, sample(type, true)).status).toBe("ok");
    });

    it("refuses a block with a wrong field", () => {
      const data = broken(type);
      expect(data, `${type} has no field that can be wrong`).not.toBeNull();
      expect(validateBlock(type, data).status).toBe("invalid");
    });

    it("takes its type from the fence, not from the data", () => {
      const result = validateBlock(type, { ...sample(type, false), type: "paragraph" });
      expect(result.status).toBe("ok");
      expect(result.status === "ok" && result.block.type).toBe(type);
    });
  });
});

describe("validateBlock", () => {
  it("refuses an unknown type and anything that is not an object", () => {
    expect(validateBlock("no-such-block", {})).toMatchObject({ status: "invalid" });
    expect(validateBlock("paragraph", [])).toMatchObject({ status: "invalid" });
    expect(validateBlock("paragraph", "text")).toMatchObject({ status: "invalid" });
  });

  it("names the field that is wrong", () => {
    const result = validateBlock("paragraph", { text: 5 });
    expect(result.status === "invalid" && result.message).toContain("text");
  });
});

describe("parseBlock", () => {
  it("refuses bad JSON and blocks that are too large", () => {
    expect(parseBlock("paragraph", "{oops")).toEqual({ message: "The block is not valid JSON", status: "invalid" });
    expect(parseBlock("paragraph", " ".repeat(MAX_BLOCK_CHARS + 1)).status).toBe("invalid");
  });

  it("reads a valid block", () => {
    expect(parseBlock("paragraph", '{"text": "hello"}')).toMatchObject({ block: { text: "hello", type: "paragraph" }, status: "ok" });
  });
});

describe("splitSegments", () => {
  it("separates Markdown from a closed block", () => {
    const segments = splitSegments('Before\n\n```planwise:callout\n{"body": "x"}\n```\n\nAfter');
    expect(segments.map((segment) => segment.kind)).toEqual(["markdown", "block", "markdown"]);
    expect(segments[1]).toMatchObject({ blockType: "callout", complete: true, raw: '{"body": "x"}' });
  });

  it("marks a block that is still arriving as incomplete", () => {
    const [segment] = splitSegments('```planwise:callout\n{"body": "x"');
    expect(segment).toMatchObject({ complete: false, kind: "block" });
  });

  it("never reads a block fence inside an ordinary code block", () => {
    const segments = splitSegments("```md\n```planwise:callout\n{}\n```\n```");
    expect(segments.every((segment) => segment.kind === "markdown")).toBe(true);
  });

  it("stops drawing blocks after the limit", () => {
    const one = '```planwise:divider\n{}\n```\n';
    const segments = splitSegments(one.repeat(MAX_BLOCKS_PER_REPLY + 5));
    expect(segments.filter((segment) => segment.kind === "block")).toHaveLength(MAX_BLOCKS_PER_REPLY);
  });
});

describe("buildBlocksPrompt", () => {
  const prompt = buildBlocksPrompt();

  it("teaches every block type exactly once", () => {
    for (const type of BLOCK_TYPES) {
      expect(prompt.split(`- \`${type}\``).length - 1, type).toBe(1);
    }
  });

  it("keeps required fields visible and marks optional ones", () => {
    const line = (type: string) => prompt.split("\n").find((text) => text.startsWith(`- \`${type}\``)) ?? "";
    expect(line("info-block")).toContain("title: text");
    expect(line("info-block")).not.toContain("title?");
    expect(line("callout")).toContain("body: text");
    expect(line("callout")).toContain("tone?:");
  });

  it("stays small enough to send with every request", () => {
    expect(prompt.length).toBeLessThan(25_000);
  });
});
