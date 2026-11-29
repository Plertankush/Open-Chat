import { cn } from "@/lib/utils";

/** Small "Soon" pill that marks a feature that is not built yet. */
export function SoonBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full border border-border px-2 py-0.5 font-medium text-xs",
        className
      )}
    >
      Soon
    </span>
  );
}
