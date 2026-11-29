import { describe, expect, it } from "vitest";
import { COLOR_KEYS, FONT_IDS } from "./style";
import { buildStylePrompt } from "./style-prompt";

describe("buildStylePrompt", () => {
  const prompt = buildStylePrompt();

  it("names every colour and font the style can hold", () => {
    for (const key of [...COLOR_KEYS, ...FONT_IDS]) {
      expect(prompt, key).toContain(key);
    }
  });

  it("tells the model to design per artifact and to keep text readable", () => {
    expect(prompt).toContain("Do not reuse one look");
    expect(prompt).toContain("4.5:1");
  });
});
