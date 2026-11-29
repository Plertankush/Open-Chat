"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { IconTile, ListCard, SectionList } from "@/components/shared/section-list";
import { SectionAddButton, SectionPage } from "@/components/shared/section-page";
import { NameDialog } from "@/components/shared/name-dialog";
import { Button } from "@/components/ui/button";
import {
  type ClusterSummary,
  useClusters,
  useCreateCluster,
} from "@/hooks/use-clusters";
import { timeAgo } from "@/lib/time-ago";

function ClusterRow({ cluster }: { cluster: ClusterSummary }) {
  return (
    <ListCard>
      <Link
        className="flex items-center gap-3 p-3 transition-colors hover:bg-accent"
        href={`/clusters/${cluster.id}`}
      >
        <IconTile>
          <Icon className="size-6" name="clusters" />
        </IconTile>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-base">{cluster.name}</span>
          <span className="text-muted-foreground text-sm">
            {cluster.chatCount} {cluster.chatCount === 1 ? "chat" : "chats"} •
            Updated {timeAgo(cluster.updatedAt)}
          </span>
        </span>
        <Icon
          className="size-5 shrink-0 text-muted-foreground"
          name="chevronRight"
        />
      </Link>
    </ListCard>
  );
}

/** Clusters page: every cluster (a group of related chats that share memory and files), search, and a + button to make a new one. */
export function ClustersPage() {
  const { clusters, isLoading } = useClusters();
  const createAndOpen = useCreateCluster();
  const [query, setQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleOpenCreate = useCallback(() => setIsCreating(true), []);

  const visibleClusters = useMemo(() => {
    const text = query.trim().toLowerCase();
    return clusters.filter((cluster) => cluster.name.toLowerCase().includes(text));
  }, [clusters, query]);

  return (
    <SectionPage
      action={<SectionAddButton label="New cluster" onClick={handleOpenCreate} />}
      description="Groups of related chats that share memory, files and context."
      search={{ label: "Search clusters", onChange: setQuery, value: query }}
      title="Clusters"
    >
      {isLoading ? <ListSkeleton /> : null}

      {visibleClusters.length > 0 ? (
        <SectionList>
          {visibleClusters.map((cluster) => (
            <ClusterRow cluster={cluster} key={cluster.id} />
          ))}
        </SectionList>
      ) : null}

      {!isLoading && clusters.length > 0 && visibleClusters.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground text-sm">
          No cluster matches your search.
        </p>
      ) : null}

      {!isLoading && clusters.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Icon className="size-8" name="clusters" />
          <p className="font-medium text-sm">No clusters yet</p>
          <p className="max-w-xs text-muted-foreground text-sm">
            Put chats about one topic in a cluster. Add instructions, memory and
            files once, and every chat inside starts with them.
          </p>
          <Button onClick={handleOpenCreate}>Create a cluster</Button>
        </div>
      ) : null}

      <NameDialog
        label="Cluster name"
        onOpenChange={setIsCreating}
        onSubmit={createAndOpen}
        open={isCreating}
        submitLabel="Create"
        title="New cluster"
      />
    </SectionPage>
  );
}
