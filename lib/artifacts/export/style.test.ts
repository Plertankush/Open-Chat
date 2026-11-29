import { describe, expect, it } from "vitest";
import { buildPreview } from "../preview";
import { designStyle } from "../style-designer";

const base = { content: "# Plan\n\nText with [a link](https://example.com).\n\n> Quote\n\n```ts\nconst a = 1;\n```\n", family: "document", title: "Plan", typeId: "prd", version: 1 } as const;
const htmlOf = (style: unknown) => {
  const preview = buildPreview({ ...base, style });
  return preview.kind === "page" ? preview.html : "";
};

describe("a style drives the page", () => {
  it("writes the style's colours, font sizes and shapes into the page", () => {
    const style = designStyle({ family: "document", seed: "t", title: "Plan", typeId: "prd" });
    const html = htmlOf(style);
    for (const color of [style.background, style.text, style.heading, style.link, style.accent, style.surface, style.codeBackground]) {
      expect(html, color).toContain(color);
    }
    expect(html).toContain(`font-size:${style.baseSize}px`);
    expect(html).toContain(`border-radius:${style.radius}px`);
  });

  it("gives two artifacts different pages", () => {
    const first = htmlOf(designStyle({ family: "document", title: "Plan A", typeId: "prd" }));
    const second = htmlOf(designStyle({ family: "document", title: "Plan B", typeId: "prd" }));
    expect(first).not.toEqual(second);
  });

  it("never lets a style break out of the page", () => {
    const html = htmlOf({ accent: "red;}</style><script>alert(1)</script>", radius: "9999px", text: "javascript:1", bodyFont: "x;}body{display:none" });
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("javascript:1");
    expect(html).not.toContain("display:none");
  });

  it("falls back to a readable page when there is no style", () => {
    expect(htmlOf(undefined)).toContain("color:#111111");
  });
});
