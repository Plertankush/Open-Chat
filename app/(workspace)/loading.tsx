import { PageSkeleton } from "@/components/shared/page-skeleton";

/** Shown at once while a workspace page (Clusters, Skills, Library...) loads, so the old chat never lingers on screen. */
export default function Loading() {
  return <PageSkeleton />;
}
