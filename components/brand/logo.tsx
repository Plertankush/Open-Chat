type LogoProps = { size?: number; className?: string };

/** Planwise mark: three roadmap bars. Uses currentColor, so it follows the text colour in light and dark themes. */
export function Logo({ size = 32, className }: LogoProps) {
  return (
    <svg
      aria-label="Planwise"
      className={className}
      height={size}
      role="img"
      viewBox="0 0 100 100"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect fill="currentColor" height="14" rx="7" width="72" x="14" y="22" />
      <rect fill="currentColor" height="14" rx="7" width="52" x="14" y="43" />
      <rect fill="currentColor" height="14" rx="7" width="32" x="14" y="64" />
    </svg>
  );
}
