"use client";

import { type ComponentType, createContext, useContext } from "react";
import { cn } from "@/lib/utils";

type ChildViewProps = { value: unknown; depth: number };

/**
 * Blocks that hold other blocks (tabs, columns, groups) draw their children through this context.
 * The renderer supplies the view, which keeps layout blocks from importing the block registry (no import cycle).
 */
const ChildViewContext = createContext<ComponentType<ChildViewProps> | null>(null);
const DepthContext = createContext(0);

export const ChildViewProvider = ChildViewContext.Provider;

/** Draws a list of child blocks, one level deeper than the block that holds them. */
export function ChildBlocks({ items, className }: { items: readonly unknown[]; className?: string }) {
  const View = useContext(ChildViewContext);
  const depth = useContext(DepthContext) + 1;

  if (!View) {
    return null;
  }

  return (
    <DepthContext.Provider value={depth}>
      <div className={cn("flex min-w-0 flex-col gap-3", className)}>
        {items.map((item, index) => (
          // Children never reorder, so the position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: static list of child blocks
          <View depth={depth} key={index} value={item} />
        ))}
      </div>
    </DepthContext.Provider>
  );
}
