/** One short sentence under the page title that says what the page is for. */
export function SettingsPageIntro({ children }: { children: string }) {
  return <p className="px-1 text-muted-foreground text-sm">{children}</p>;
}
