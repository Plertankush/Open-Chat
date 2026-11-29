import { Suspense } from "react";
import { ArtifactPage } from "@/components/artifacts/workspace/artifact-workspace";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ArtifactPage />
    </Suspense>
  );
}

/** One placeholder page. Real ids are created in the browser, so they are read on the client. */
export function generateStaticParams() {
  return [{ id: "preview" }];
}
