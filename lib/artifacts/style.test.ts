import { describe, expect, it } from "vitest";
import { contrastRatio } from "../chat-blocks/tech";
import { designStyle } from "./style-designer";
import { normalizeColor, normalizeStyle, PLAIN_STYLE, resolveStyle, styleProblems } from "./style";

describe("normalizeColor", () => {
  it("accepts #rgb and #rrggbb in any case", () => {
    expect(normalizeColor("#ABC")).toBe("#aabbcc");
    expect(normalizeColor(" #1F4FBF ")).toBe("#1f4fbf");
  });

  it("refuses names, functions and anything that could break out of CSS or XML", () => {
    for (const value of ["red", "rgb(0,0,0)", "#12", "#12345g", "#fff;}</style><script>x</script>", 5, null, undefined, "url(x)"]) {
      expect(normalizeColor(value), String(value)).toBeNull();
    }
  });
});

describe("normalizeStyle", () => {
  it("fills everything that is missing or not valid with the plain value", () => {
    expect(normalizeStyle(null)).toEqual(PLAIN_STYLE);
    expect(normalizeStyle({ accent: "not a colour", bodyFont: "Comic Sans", radius: "big", table: "zebra" })).toEqual({ ...PLAIN_STYLE, table: "zebra" });
  });

  it("clamps numbers into their range and steps", () => {
    expect(normalizeStyle({ baseSize: 99, headingScale: 0.2, lineHeight: 1.1, radius: -4 })).toMatchObject({ baseSize: 20, headingScale: 1, lineHeight: 1.3, radius: 0 });
    expect(normalizeStyle({ lineHeight: 1.77, radius: 9.6 })).toMatchObject({ lineHeight: 1.75, radius: 10 });
  });
});

describe("resolveStyle", () => {
  it("replaces text that cannot be read, and keeps text that can", () => {
    const style = resolveStyle({ background: "#ffffff", heading: "#fafafa", link: "#f0f0f0", muted: "#eeeeee", text: "#fefefe" });
    expect(styleProblems(style)).toEqual([]);
    expect(resolveStyle({ background: "#ffffff", text: "#202020" }).text).toBe("#202020");
  });

  it("makes dark backgrounds readable too", () => {
    const style = resolveStyle({ background: "#101010", text: "#111111" });
    expect(contrastRatio(style.text, style.background)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("designStyle", () => {
  const request = { family: "document", title: "Pricing plan", typeId: "prd" } as const;

  it("gives the same look for the same request and another look for another seed", () => {
    expect(designStyle(request)).toEqual(designStyle(request));
    expect(designStyle({ ...request, seed: "2" })).not.toEqual(designStyle(request));
  });

  it("makes artifacts look different from each other", () => {
    const accents = new Set(Array.from({ length: 40 }, (_, index) => designStyle({ ...request, title: `Artifact ${index}` }).accent));
    expect(accents.size).toBeGreaterThan(30);
  });

  it("always reads well after resolving, over many artifacts", () => {
    for (let index = 0; index < 400; index += 1) {
      const style = resolveStyle(designStyle({ ...request, seed: String(index), title: `T${index}` }));
      expect(styleProblems(style), `seed ${index}`).toEqual([]);
    }
  });

  it("gives slides a full cover", () => {
    expect(designStyle({ family: "slides", title: "Deck", typeId: "pitch-deck" }).cover).toBe("full");
  });
});
