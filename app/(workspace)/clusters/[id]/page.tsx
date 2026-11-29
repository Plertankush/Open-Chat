import { Suspense } from "react";
import { ClusterPage } from "@/components/clusters/cluster-page";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ClusterPage />
    </Suspense>
  );
}
