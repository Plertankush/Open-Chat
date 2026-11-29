"use client";

import { useMemo } from "react";
import { useArtifacts } from "@/hooks/use-artifacts";
import { useClusters } from "@/hooks/use-clusters";
import { useLibrary } from "@/hooks/use-library";

export type StorageCategory = {
  id: "library" | "artifacts" | "clusters";
  label: string;
  bytes: number;
};

const textEncoder = new TextEncoder();

/** How much room the person's files, artifacts and cluster files take, counted from the data kept in this browser. */
export function useStorageUsage() {
  const { items, isLoading: libraryLoading } = useLibrary();
  const { documents, isLoading: artifactsLoading } = useArtifacts();
  const { clusters, isLoading: clustersLoading } = useClusters();

  const categories = useMemo<StorageCategory[]>(
    () => [
      { bytes: items.reduce((sum, item) => sum + item.size, 0), id: "library", label: "Library files" },
      {
        bytes: documents.reduce((sum, document) => sum + textEncoder.encode(document.content ?? "").length, 0),
        id: "artifacts",
        label: "Artifacts",
      },
      {
        bytes: clusters.reduce(
          (sum, cluster) => sum + cluster.files.reduce((inner, file) => inner + file.size, 0),
          0
        ),
        id: "clusters",
        label: "Cluster files",
      },
    ],
    [clusters, documents, items]
  );

  return {
    categories,
    isLoading: libraryLoading || artifactsLoading || clustersLoading,
    totalBytes: categories.reduce((sum, category) => sum + category.bytes, 0),
  };
}
