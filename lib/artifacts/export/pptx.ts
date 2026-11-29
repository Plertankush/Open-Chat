import { itemText, parseDeck, type Slide } from "../slides";
import { plainText } from "../markdown-ast";
import { type ArtifactStyle, fontsOf, onAccent } from "../style";

/**
 * The deck as a PowerPoint file, made with PptxGenJS (MIT, https://github.com/gitbrent/PptxGenJS).
 * The library does the Office file format; this file only turns slides into its calls and applies the style.
 */

const hex = (color: string) => color.replace("#", "").toUpperCase();
const SLIDE_WIDTH = 13.333;
const MARGIN = 0.6;

type PptxOptions = { title: string; style: ArtifactStyle };

function bodyLines(slide: Slide): string[] {
  return slide.nodes.flatMap((node) => {
    switch (node.type) {
      case "paragraph":
      case "quote":
        return [plainText(node.text)];
      case "list":
        return node.items.map(itemText);
      case "code":
        return node.text.split("\n");
      case "table":
        return [node.header, ...node.rows].map((row) => row.map(plainText).join("   |   "));
      default:
        return [];
    }
  });
}

/** Makes the PPTX file. The library is loaded only when this runs, so it stays out of the main bundle. */
export async function toPptx(markdown: string, { title, style }: PptxOptions): Promise<Blob> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const deck = new PptxGenJS();
  deck.layout = "LAYOUT_WIDE";
  deck.title = title;

  parseDeck(markdown).forEach((slide, index) => {
    const page = deck.addSlide();
    const cover = index === 0;
    page.background = { color: hex(cover ? style.accent : style.background) };
    const color = hex(cover ? onAccent(style) : style.text);
    const titleColor = hex(cover ? onAccent(style) : style.heading);
    page.addText(slide.title || title, { bold: true, color: titleColor, fontFace: fontsOf(style).office.heading, fontSize: cover ? 40 : 30, h: 1.1, w: SLIDE_WIDTH - MARGIN * 2, x: MARGIN, y: cover ? 2.4 : 0.5 });
    const lines = bodyLines(slide);
    if (lines.length > 0) {
      page.addText(
        lines.map((line) => ({ options: { bullet: !cover, breakLine: true }, text: line })),
        { color, fontFace: fontsOf(style).office.body, fontSize: cover ? 22 : 20, h: 4.8, valign: "top", w: SLIDE_WIDTH - MARGIN * 2, x: MARGIN, y: cover ? 3.6 : 1.8 },
      );
    }
    if (slide.notes) {
      page.addNotes(slide.notes);
    }
  });
  const data = await deck.write({ outputType: "blob" });
  return data as Blob;
}
