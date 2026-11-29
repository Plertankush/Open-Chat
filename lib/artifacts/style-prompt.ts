import { CARD_TOPS, CARDS, COLOR_KEYS, COVERS, FONT_IDS, HEADING_STYLES, TABLES, WIDTHS } from "./style";

/**
 * The part of the model's instructions that makes it design each artifact's look itself, instead of reusing a template.
 * It is built from the constants in `style.ts`, so a new option there is taught here with no second place to edit.
 */

const list = (values: readonly string[]) => values.map((value) => `"${value}"`).join(" | ");

/** The instruction the model follows when it writes the `style` of an artifact. */
export function buildStylePrompt(): string {
  return [
    "Design the look of every artifact you make. Do not reuse one look for everything: choose colours, fonts and shapes that suit this artifact's purpose, audience and tone (a legal memo, a pitch deck and a playful onboarding guide should not look alike).",
    "Return it as a `style` JSON object next to the artifact's content:",
    `- Colours, each \`#rrggbb\`: ${COLOR_KEYS.join(", ")}. \`accent\` is for bands, bars and rules and may be bold; text colours must keep a contrast of at least 4.5:1 on their background (the app replaces any that do not).`,
    `- Fonts (\`headingFont\`, \`bodyFont\`, \`codeFont\`): ${list(FONT_IDS)}.`,
    "- Numbers: `baseSize` 13-20 (px), `lineHeight` 1.3-2, `headingScale` 1-1.6, `radius` 0-24 (px; 0 is square).",
    `- Choices: \`width\` ${list(WIDTHS)}; \`cover\` ${list(COVERS)}; \`headingStyle\` ${list(HEADING_STYLES)}; \`card\` ${list(CARDS)}; \`cardTop\` ${list(CARD_TOPS)}; \`table\` ${list(TABLES)}.`,
    "Any field you leave out takes a plain default. Write only values from these lists; anything else is ignored.",
  ].join("\n");
}
