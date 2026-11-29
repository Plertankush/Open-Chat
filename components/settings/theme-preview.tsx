import type { CSSProperties } from "react";
import type { AccentName } from "@/lib/preferences";

export type ThemeChoice = "dark" | "light";

type PreviewPalette = {
  frame: string;
  sidebar: string;
  main: string;
  box: string;
  line: string;
  /** The plain accent of this theme: near black on light, near white on dark. Same values as `--primary` in globals.css. */
  neutral: string;
};

/** Colours of the little app drawn inside each theme card. */
const PALETTES: Record<ThemeChoice, PreviewPalette> = {
  dark: {
    box: "#2a2a30",
    frame: "linear-gradient(135deg, #0c0c0e, #17171a)",
    line: "#55555e",
    main: "#1b1b1f",
    neutral: "#f5f6f8",
    sidebar: "#121215",
  },
  light: {
    box: "#e9e9ea",
    frame: "linear-gradient(135deg, #c9c9cc, #e4e4e6)",
    line: "#b4b4b8",
    main: "#ffffff",
    neutral: "#141517",
    sidebar: "#f1f1f2",
  },
};

/** Paint of each accent in the mini app: the gradient and orange come from the tokens, black or white depends on the theme. */
export function getAccentPaint(theme: ThemeChoice, accent: AccentName): string {
  if (accent === "gradient") {
    return "var(--brand-gradient)";
  }
  if (accent === "orange") {
    return "var(--brand)";
  }
  return PALETTES[theme].neutral;
}

type ThemePreviewProps = {
  theme: ThemeChoice;
  /** When set, the main button in the picture is drawn in this accent. */
  accent?: AccentName;
};

function Line({ color, width }: { color: string; width: number }) {
  const style: CSSProperties = { background: color, width: `${width}%` };
  return <span className="block h-[3px] rounded-full" style={style} />;
}

/** Mini picture of the app in one theme, used as the clickable face of a theme card. */
export function ThemePreview({ theme, accent }: ThemePreviewProps) {
  const palette = PALETTES[theme];
  const accentPaint = accent ? getAccentPaint(theme, accent) : palette.box;

  return (
    <span
      aria-hidden
      className="relative block h-full w-full overflow-hidden rounded-xl"
      style={{ background: palette.frame }}
    >
      <span
        className="absolute top-[22%] right-0 bottom-0 left-[14%] flex overflow-hidden rounded-tl-xl"
        style={{ background: palette.main }}
      >
        <span
          className="flex w-[30%] flex-col gap-1.5 p-2"
          style={{ background: palette.sidebar }}
        >
          <Line color={palette.line} width={80} />
          <Line color={palette.line} width={55} />
          <Line color={palette.line} width={35} />
        </span>
        <span className="flex flex-1 flex-col gap-1.5 p-2">
          <Line color={palette.line} width={45} />
          <Line color={palette.line} width={30} />
          <span className="mt-1 flex gap-1.5">
            <span
              className="h-6 flex-1 rounded-md"
              style={{ background: palette.box }}
            />
            <span
              className="h-6 flex-1 rounded-md"
              style={{ background: accentPaint }}
            />
          </span>
        </span>
      </span>
      <span className="absolute top-[7%] left-[16%] flex gap-1">
        {[0, 1, 2].map((dot) => (
          <span
            className="size-1 rounded-full"
            key={dot}
            style={{ background: palette.line }}
          />
        ))}
      </span>
    </span>
  );
}
