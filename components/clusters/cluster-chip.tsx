"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Icon } from "@/components/icons/icon";
import { fetcher } from "@/lib/api/client";
import type { Cluster } from "@/lib/db/schema";

type ClusterChipProps = {
  /** The cluster of a saved chat (`null` for none). `undefined` while the chat is not saved yet: the `?cluster=` address then decides. */
  savedClusterId: string | null | undefined;
};

/** Small pill in the chat header that names the cluster the chat is in (or is about to start in) and links to it. */
export function ClusterChip({ savedClusterId }: ClusterChipProps) {
  const searchParams = useSearchParams();
  const clusterId =
    savedClusterId === undefined ? searchParams.get("cluster") : savedClusterId;

  const { data } = useSWR<{ cluster: Cluster }>(
    clusterId
      ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/cluster?id=${clusterId}`
      : null,
    fetcher,
    { shouldRetryOnError: false }
  );

  if (!data) {
    return null;
  }

  return (
    <Link
      className="pointer-events-auto flex h-9 max-w-36 items-center gap-2 rounded-full border border-border bg-background/80 px-3 text-xs backdrop-blur"
      href={`/clusters/${data.cluster.id}`}
    >
      <Icon className="size-4 shrink-0" name="clusters" />
      <span className="truncate">{data.cluster.name}</span>
    </Link>
  );
}
