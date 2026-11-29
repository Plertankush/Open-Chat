import { describe, expect, it } from "vitest";
import { checkConsistency, factsToPrompt, normalizeFacts } from "./facts";

describe("normalizeFacts", () => {
  it("trims keys and values and drops empty facts", () => {
    expect(normalizeFacts({ " Stack ": "Next.js", Audience: "   ", "Product name": "  Planwise " })).toEqual({
      "Product name": "Planwise",
      Stack: "Next.js",
    });
  });
});

describe("factsToPrompt", () => {
  it("writes one line per known fact", () => {
    expect(factsToPrompt({ Pricing: "", Stack: "Next.js" })).toBe("- Stack: Next.js");
  });
});

describe("checkConsistency", () => {
  const facts = { "Product name": "Planwise", Stack: "Next.js" };

  it("reports a line that names a fact with another value", () => {
    const found = checkConsistency(facts, [{ content: "**Stack:** Remix\nProduct name: Planwise", title: "PRD" }]);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ artifactTitle: "PRD", expected: "Next.js", found: "Remix", key: "Stack" });
  });

  it("accepts matching values and ignores prose that only mentions a key", () => {
    const content = "Stack: next.js.\nThe stack we picked was Remix.";
    expect(checkConsistency(facts, [{ content, title: "Spec" }])).toEqual([]);
  });

  it("skips placeholders such as [TBD]", () => {
    expect(checkConsistency(facts, [{ content: "Stack: [TBD]", title: "Draft" }])).toEqual([]);
  });
});
