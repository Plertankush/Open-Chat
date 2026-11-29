import { Skeleton } from "@/components/ui/skeleton";

/** Grey placeholder rows with the shape of a `ListCard`, shown while a section page loads its list. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, row) => (
        <Skeleton className="h-[72px] w-full rounded-2xl" key={row} />
      ))}
    </div>
  );
}
