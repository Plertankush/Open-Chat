import { Toaster } from "sonner";

/** Settings pages have no sidebar and no navbar: only a round button to leave. */
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Toaster position="top-center" theme="system" />
      {children}
    </>
  );
}
