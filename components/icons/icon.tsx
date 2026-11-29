import type { SVGProps } from "react";
import { ICONS, type IconName } from "./icon-paths";

const STROKE_WIDTH = 1.75;
const DEFAULT_SIZE = 24;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name" | "ref"> & {
  name: IconName;
  /** Rendered width and height in px. Tailwind `size-*` classes override it. */
  size?: number;
};

/** Renders an icon from the Planwise icon set. Colour follows the surrounding text (currentColor). */
export function Icon({ name, size = DEFAULT_SIZE, ...svgProps }: IconProps) {
  const icon: { line: string } = ICONS[name];

  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={STROKE_WIDTH}
      viewBox="0 0 24 24"
      width={size}
      {...svgProps}
    >
      <path d={icon.line} />
    </svg>
  );
}

export type { IconName };
