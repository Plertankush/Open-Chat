import { Toaster } from "sonner";

/** A project opens as a full page: no app sidebar, only its own close button. */
export default function ProjectLayout({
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
