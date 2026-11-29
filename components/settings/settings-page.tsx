import type { ReactNode } from "react";
import { BackButton } from "@/components/shared/back-button";

type SettingsPageProps = {
  /** Title of the page. Leave out on the main settings page. */
  title?: string;
  /** Where the arrow button goes when there is no earlier page to return to. */
  backHref: string;
  children: ReactNode;
};

/** Frame of every settings page: one circular icon button (no text), an optional title, then the content. */
export function SettingsPage({
  title,
  backHref,
  children,
}: SettingsPageProps) {
  return (
    <div className="flex h-dvh flex-col overflow-y-auto bg-background">
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-center px-4">
        <BackButton
          className="absolute left-4"
          fallbackHref={backHref}
          variant="outline"
        />
        {title ? <h1 className="font-semibold text-base">{title}</h1> : null}
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pt-2 pb-16">
        {children}
      </main>
    </div>
  );
}
