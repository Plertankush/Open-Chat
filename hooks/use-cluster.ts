"use client";

import { useCallback } from "react";
import useSWR, { useSWRConfig } from "swr";
import { apiFetch, fetcher } from "@/lib/api/client";
import type { ClusterSummary } from "@/hooks/use-clusters";
import type { Chat, Cluster, ClusterFile } from "@/lib/db/schema";

const CLUSTER_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/cluster`;

type ClusterDetail = { cluster: ClusterSummary; chats: Chat[] };

export type ClusterChanges = Partial<
  Pick<Cluster, "name" | "instructions" | "memory" | "facts"> & { files: ClusterFile[] }
>;

const isClusterCacheKey = (key: unknown) =>
  typeof key === "string" && key.includes("/api/cluster");

/** One cluster with its chats, plus `update` and `remove`. */
export function useCluster(id: string) {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading } = useSWR<ClusterDetail>(
    `${CLUSTER_URL}?id=${id}`,
    fetcher,
    { shouldRetryOnError: false }
  );

  const update = useCallback(
    async (changes: ClusterChanges) => {
      await apiFetch(CLUSTER_URL, {
        body: JSON.stringify({ id, ...changes }),
        method: "PATCH",
      });
      await mutate(isClusterCacheKey);
    },
    [id, mutate]
  );

  const remove = useCallback(async () => {
    await apiFetch(`${CLUSTER_URL}?id=${id}`, { method: "DELETE" });
    await mutate(isClusterCacheKey);
  }, [id, mutate]);

  return {
    chats: data?.chats ?? [],
    cluster: data?.cluster ?? null,
    isLoading,
    isMissing: Boolean(error),
    remove,
    update,
  };
}
