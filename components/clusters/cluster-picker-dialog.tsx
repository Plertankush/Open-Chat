"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useChatActions } from "@/hooks/use-chat-actions";
import { type ClusterSummary, useClusters } from "@/hooks/use-clusters";
import type { Chat } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

type ClusterPickerDialogProps = {
  chat: Pick<Chat, "id" | "clusterId">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function ClusterChoice({
  cluster,
  selected,
  onPick,
}: {
  cluster: ClusterSummary;
  selected: boolean;
  onPick: (cluster: ClusterSummary) => void;
}) {
  const handleClick = useCallback(() => {
    onPick(cluster);
  }, [cluster, onPick]);

  return (
    <button
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent",
        selected && "bg-accent"
      )}
      onClick={handleClick}
      type="button"
    >
      <Icon className="size-5 shrink-0" name="clusters" />
      <span className="min-w-0 flex-1 truncate">{cluster.name}</span>
      {selected ? <Icon className="size-4 shrink-0" name="check" /> : null}
    </button>
  );
}

/** "Add to cluster": pick the cluster this chat belongs to, make a new one, or take the chat out of its cluster. */
export function ClusterPickerDialog({
  chat,
  open,
  onOpenChange,
}: ClusterPickerDialogProps) {
  const { moveToCluster } = useChatActions();
  const { clusters, create } = useClusters();

  const handlePick = useCallback(
    async (cluster: { id: string; name: string }) => {
      onOpenChange(false);
      await moveToCluster(chat.id, cluster);
    },
    [chat.id, moveToCluster, onOpenChange]
  );

  const handleCreate = useCallback(async () => {
    const cluster = await create();
    if (cluster) {
      await handlePick(cluster);
    }
  }, [create, handlePick]);

  const handleRemove = useCallback(async () => {
    onOpenChange(false);
    await moveToCluster(chat.id, null);
  }, [chat.id, moveToCluster, onOpenChange]);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to cluster</DialogTitle>
        </DialogHeader>
        <div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
          {clusters.map((cluster) => (
            <ClusterChoice
              cluster={cluster}
              key={cluster.id}
              onPick={handlePick}
              selected={cluster.id === chat.clusterId}
            />
          ))}
          {clusters.length === 0 ? (
            <p className="py-4 text-center text-muted-foreground text-sm">
              You have no clusters yet.
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={handleCreate} variant="outline">
            <Icon className="size-4" name="plus" />
            New cluster
          </Button>
          {chat.clusterId ? (
            <Button onClick={handleRemove} variant="ghost">
              Remove from cluster
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
