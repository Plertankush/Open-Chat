"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { apiFetch, fetcher } from "@/lib/api/client";
import type { Cluster } from "@/lib/db/schema";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const CLUSTERS_URL = `${BASE_PATH}/api/clusters`;

export type ClusterSummary = Cluster & { chatCount: number };

/** The person's clusters, newest first, and `create` to make a new one at once. */
export function useClusters() {
  const { data, mutate } = useSWR<ClusterSummary[]>(CLUSTERS_URL, fetcher);

  const create = useCallback(
    async (name?: string): Promise<Cluster | null> => {
      const response = await apiFetch(CLUSTERS_URL, {
        body: JSON.stringify({ name }),
        method: "POST",
      });

      if (!response.ok) {
        toast.error("Could not create the cluster");
        return null;
      }

      const cluster: Cluster = await response.json();
      await mutate();
      return cluster;
    },
    [mutate]
  );

  return { clusters: data ?? [], create, isLoading: !data };
}

/** Returns a function that makes a new cluster (with the given name) and opens its page. */
export function useCreateCluster() {
  const router = useRouter();
  const { create } = useClusters();

  return useCallback(
    async (name?: string) => {
      const cluster = await create(name);
      if (cluster) {
        router.push(`/clusters/${cluster.id}`);
      }
    },
    [create, router]
  );
}
