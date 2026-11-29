import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SettingsControlRowProps = {
  title: string;
  /** One short line under the title. */
  description?: string;
  /** The control, placed on the right. */
  children: ReactNode;
  /** Stacks the control under the text. For wide controls such as a text field. */
  stacked?: boolean;
};

/** A row of a settings card: title and description on the left, the control on the right. */
export function SettingsControlRow({ title, description, children, stacked }: SettingsControlRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-14 gap-3 px-4 py-3",
        stacked ? "flex-col" : "items-center justify-between"
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium text-sm">{title}</span>
        {description ? <span className="text-muted-foreground text-xs">{description}</span> : null}
      </div>
      <div className={cn("shrink-0", stacked && "w-full")}>{children}</div>
    </div>
  );
}
