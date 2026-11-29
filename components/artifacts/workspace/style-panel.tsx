"use client";

import { type ChangeEvent, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  type ArtifactStyle,
  CARD_TOPS,
  CARDS,
  COLOR_KEYS,
  type ColorKey,
  COVERS,
  FONT_IDS,
  FONTS,
  HEADING_STYLES,
  normalizeStyle,
  PLAIN_STYLE,
  styleProblems,
  TABLES,
  WIDTHS,
} from "@/lib/artifacts/style";
import { designStyle } from "@/lib/artifacts/style-designer";
import type { ArtifactFamily } from "@/lib/artifacts/types";

const COLOR_LABELS: Record<ColorKey, string> = {
  accent: "Accent (bands, bars, rules)",
  background: "Page background",
  border: "Lines and borders",
  codeBackground: "Code background",
  codeText: "Code text",
  heading: "Headings",
  link: "Links",
  muted: "Muted text",
  surface: "Cards and table headers",
  text: "Body text",
};

const FONT_LABELS = { bodyFont: "Body font", codeFont: "Code font", headingFont: "Heading font" } as const;

const CHOICES = [
  { label: "Page width", name: "width", options: WIDTHS },
  { label: "Cover", name: "cover", options: COVERS },
  { label: "Headings", name: "headingStyle", options: HEADING_STYLES },
  { label: "Cards", name: "card", options: CARDS },
  { label: "Top of a card", name: "cardTop", options: CARD_TOPS },
  { label: "Tables", name: "table", options: TABLES },
] as const;

const RANGES = [
  { label: "Text size", max: 20, min: 13, name: "baseSize", step: 1, unit: "px" },
  { label: "Line spacing", max: 2, min: 1.3, name: "lineHeight", step: 0.05, unit: "" },
  { label: "Heading size", max: 1.6, min: 1, name: "headingScale", step: 0.05, unit: "×" },
  { label: "Corner radius", max: 24, min: 0, name: "radius", step: 1, unit: "px" },
] as const;

const FIELD = "h-10 rounded-lg border bg-background px-3 text-sm";

type StylePanelProps = {
  style: ArtifactStyle;
  title: string;
  typeId: string;
  family: ArtifactFamily;
  onChange: (style: ArtifactStyle) => void;
};

/**
 * Every part of an artifact's look, one control each. The model writes the first version of this style when it makes the artifact;
 * here the person can change any part. The preview and every export follow it, and changing it adds no version.
 */
export function StylePanel({ style, title, typeId, family, onChange }: StylePanelProps) {
  const problems = styleProblems(style);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, type, value } = event.target;
      onChange(normalizeStyle({ ...style, [name]: type === "range" ? Number(value) : value }));
    },
    [onChange, style]
  );
  const handleRedesign = useCallback(() => onChange(designStyle({ family, seed: String(Date.now()), title, typeId })), [family, onChange, title, typeId]);
  const handleReset = useCallback(() => onChange(PLAIN_STYLE), [onChange]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-md text-muted-foreground text-sm">The look of this artifact. The preview and every export follow it.</p>
        <div className="flex gap-2">
          <Button onClick={handleRedesign} size="sm" type="button">
            Redesign
          </Button>
          <Button onClick={handleReset} size="sm" type="button" variant="outline">
            Plain
          </Button>
        </div>
      </div>

      {problems.length > 0 ? (
        <div className="rounded-xl border border-destructive/40 p-3 text-sm" role="status">
          <p className="font-medium">Some text is hard to read</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {problems.map((problem) => (
              <li key={problem.pair}>
                {problem.pair}: {problem.ratio.toFixed(1)}:1 (needs 4.5:1). The export uses a readable colour instead.
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="flex flex-col gap-3">
        <h3 className="font-semibold text-sm">Colours</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {COLOR_KEYS.map((key) => (
            <label className="flex items-center justify-between gap-3 text-sm" key={key}>
              <span className="min-w-0">{COLOR_LABELS[key]}</span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-muted-foreground text-xs">{style[key]}</span>
                <input aria-label={COLOR_LABELS[key]} className="size-9 cursor-pointer rounded-lg border bg-background p-0.5" name={key} onChange={handleChange} type="color" value={style[key]} />
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-semibold text-sm">Fonts</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(Object.keys(FONT_LABELS) as (keyof typeof FONT_LABELS)[]).map((name) => (
            <label className="flex flex-col gap-1 text-sm" key={name}>
              {FONT_LABELS[name]}
              <select className={FIELD} name={name} onChange={handleChange} value={style[name]}>
                {FONT_IDS.map((id) => (
                  <option key={id} value={id}>
                    {FONTS[id].label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-semibold text-sm">Size and shape</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {RANGES.map((range) => (
            <label className="flex flex-col gap-1 text-sm" key={range.name}>
              <span className="flex justify-between">
                {range.label}
                <span className="text-muted-foreground">
                  {style[range.name]}
                  {range.unit}
                </span>
              </span>
              <input className="h-8 w-full cursor-pointer" max={range.max} min={range.min} name={range.name} onChange={handleChange} step={range.step} type="range" value={style[range.name]} />
            </label>
          ))}
          {CHOICES.map((choice) => (
            <label className="flex flex-col gap-1 text-sm" key={choice.name}>
              {choice.label}
              <select className={`${FIELD} capitalize`} name={choice.name} onChange={handleChange} value={style[choice.name]}>
                {choice.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
