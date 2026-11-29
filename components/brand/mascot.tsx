"use client";

import { cn } from "@/lib/utils";

/** `still` is the plain shape. `jump` is the loading loop. `fly` is a dash to the right with speed lines. */
export type MascotVariant = "still" | "jump" | "fly";

type MascotProps = {
  variant?: MascotVariant;
  size?: number;
  /** Spoken description. Leave it out when the shape is only decoration. */
  label?: string;
  className?: string;
};

const SPEED_LINES = [
  { d: "M6 40 H36", delay: 0 },
  { d: "M2 50 H34", delay: 0.12 },
  { d: "M8 60 H38", delay: 0.24 },
];

/** A simple brand-coloured orb used as the loader. Colours come from the `--brand` token. */
export function Mascot({ variant = "still", size = 96, label, className }: MascotProps) {
  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(className)}
      height={size}
      role={label ? "img" : undefined}
      viewBox="0 0 100 100"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      {variant === "jump" ? <ellipse className="mascot-jump-shadow fill-foreground" cx="50" cy="88" rx="22" ry="3.4" /> : null}
      {variant === "fly" ? (
        <g>
          {SPEED_LINES.map((line) => (
            <path
              className="mascot-fly-line fill-none stroke-brand"
              d={line.d}
              key={line.d}
              strokeLinecap="round"
              strokeWidth="3.2"
              style={{ animationDelay: `${line.delay}s` }}
            />
          ))}
        </g>
      ) : null}
      <g transform={variant === "jump" ? "translate(15 19) scale(0.7)" : variant === "fly" ? "translate(36 26) scale(0.58)" : undefined}>
        <g className={variant === "jump" ? "mascot-jump" : variant === "fly" ? "mascot-fly" : undefined}>
          <circle className="fill-brand" cx="50" cy="50" r="40" />
        </g>
      </g>
    </svg>
  );
}
