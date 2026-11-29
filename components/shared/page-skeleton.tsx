import { ListSkeleton } from "@/components/shared/list-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shaped like a workspace page (title, subtitle, list). Shown while Clusters, Skills, Library... open. */
export function PageSkeleton() {
  return (
    <div className="flex h-dvh flex-col bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-3 md:pt-10">
        <Skeleton className="h-10 w-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-64 max-w-full" />
        </div>
        <ListSkeleton />
      </div>
    </div>
  );
}
