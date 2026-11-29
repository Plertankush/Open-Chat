import { Suspense } from "react";
import { ClusterPage } from "@/components/clusters/cluster-page";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ClusterPage />
    </Suspense>
  );
}

/** One placeholder page. Real ids are created in the browser, so they are read on the client. */
export function generateStaticParams() {
  return [{ id: "preview" }];
}
