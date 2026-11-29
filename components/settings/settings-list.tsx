import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { SoonBadge } from "@/components/shared/soon-badge";
import { cn } from "@/lib/utils";

/** A card that holds a stack of settings rows. */
export function SettingsGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "raised-card divide-y divide-border overflow-hidden rounded-xl",
        className
      )}
    >
      {children}
    </div>
  );
}

type SettingsRowProps = {
  icon: IconName;
  label: string;
  /** Small grey line under the label. */
  description?: string;
  /** Text shown on the right, for example the current value. */
  value?: string;
  /** Row opens this page. Without it the row is plain, or holds `children` (a control on the right). */
  href?: string;
  /** The page behind the row is not built yet: the row is dimmed, shows a Soon badge and does nothing. */
  soon?: boolean;
  /** Colours the row with the accent colour, for the one call to action. */
  highlight?: boolean;
  children?: ReactNode;
};

const ROW_CLASS = "flex min-h-14 items-center gap-3 px-3 py-2.5 text-sm";

/** One row of a settings group: icon tile, label, optional description and value, and an arrow when it opens a page. */
export function SettingsRow({
  icon,
  label,
  description,
  value,
  href,
  highlight,
  soon,
  children,
}: SettingsRowProps) {
  const content = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted">
        <Icon className="size-5" name={icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{label}</span>
        {description ? (
          <span className="text-muted-foreground text-xs">
            {description}
          </span>
        ) : null}
      </span>
      {value ? (
        <span className="truncate text-muted-foreground">{value}</span>
      ) : null}
      {soon ? <SoonBadge /> : null}
      {children}
      {href && !soon ? <Icon className="size-4 shrink-0 text-foreground" name="chevronRight" /> : null}
    </>
  );

  const rowClass = cn(ROW_CLASS, highlight && "text-primary", soon && "opacity-60");

  if (href && !soon) {
    return (
      <Link
        className={cn(rowClass, "transition-colors hover:bg-accent/60")}
        href={href}
      >
        {content}
      </Link>
    );
  }

  return <div className={rowClass}>{content}</div>;
}
