import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder rows shown while a settings list loads. */
export function SettingsLoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        // The rows are identical and never reorder, so the index is a stable key.
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder
        <Skeleton className="h-14 w-full rounded-xl" key={index} />
      ))}
    </div>
  );
}
