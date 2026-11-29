import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a block is still arriving. About the height of a typical block, so nothing jumps when it appears. */
export function BlockSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading block" className="raised-card flex min-h-24 flex-col gap-2 rounded-xl p-4" role="status">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

type BlockFallbackProps = {
  message: string;
  /** What the model wrote, so nothing is lost. */
  raw: string;
};

/** A block that could not be shown: a short note and the original text. The rest of the reply is not affected. */
export function BlockFallback({ message, raw }: BlockFallbackProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-border border-dashed p-3">
      <p className="text-muted-foreground text-xs">Could not show this block: {message}</p>
      <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-2 font-mono text-xs">{raw}</pre>
    </div>
  );
}
