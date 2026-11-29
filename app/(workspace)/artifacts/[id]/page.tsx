import { Suspense } from "react";
import { ArtifactPage } from "@/components/artifacts/workspace/artifact-workspace";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ArtifactPage />
    </Suspense>
  );
}
