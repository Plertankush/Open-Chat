import { Suspense } from "react";
import { ProjectWorkspace } from "@/components/projects/project-workspace";

export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh bg-background" />}>
      <ProjectWorkspace />
    </Suspense>
  );
}
