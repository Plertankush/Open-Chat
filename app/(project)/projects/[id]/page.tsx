import { Suspense } from "react";
import { ProjectWorkspace } from "@/components/projects/project-workspace";

export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh bg-background" />}>
      <ProjectWorkspace />
    </Suspense>
  );
}

/** One placeholder page. Real ids are created in the browser, so they are read on the client. */
export function generateStaticParams() {
  return [{ id: "preview" }];
}
