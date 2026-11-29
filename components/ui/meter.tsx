import { cn } from "@/lib/utils";

type MeterProps = {
  /** What is measured, for screen readers. */
  label: string;
  value: number;
  max: number;
  className?: string;
};

/** A thin progress bar. The bar never grows past 100%, and a zero or negative maximum shows an empty bar. */
export function Meter({ label, value, max, className }: MeterProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={0}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
      className={cn("well h-2 overflow-hidden rounded-full", className)}
      role="progressbar"
    >
      <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
    </div>
  );
}
