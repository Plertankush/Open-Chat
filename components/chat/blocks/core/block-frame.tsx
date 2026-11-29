import { cn } from "@/lib/utils";

type BlockFrameProps = {
  /** Heading shown above the content. */
  title?: string;
  /** Small grey line under the content. */
  caption?: string;
  /** Draws the raised card around the content. */
  card?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** The shell every block shares: optional title above, optional caption below, optional card. */
export function BlockFrame({ title, caption, card, className, children }: BlockFrameProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-2", card && "raised-card rounded-xl p-4", className)}>
      {title ? <h4 className="font-semibold text-sm">{title}</h4> : null}
      {children}
      {caption ? <p className="text-muted-foreground text-xs">{caption}</p> : null}
    </section>
  );
}
