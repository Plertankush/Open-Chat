import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The list on a section page: separate rounded cards with a small gap between them. */
export function SectionList({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

/** One card of a `SectionList`. The row inside decides its own padding. */
export function ListCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <li className={cn("raised-card overflow-hidden rounded-2xl", className)}>
      {children}
    </li>
  );
}

/** Rounded square behind the icon of a list row. */
export function IconTile({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted",
        className
      )}
    >
      {children}
    </span>
  );
}
