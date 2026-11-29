"use client";

import { type ChangeEvent, useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import type { ChatHistory } from "@/components/chat/sidebar-history";
import { SettingsConfirmDialog } from "@/components/settings/ui/settings-confirm-dialog";
import { SettingsEmptyState } from "@/components/settings/ui/settings-empty-state";
import { SettingsLoadingState } from "@/components/settings/ui/settings-loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatActions } from "@/hooks/use-chat-actions";
import { useRegionalFormat } from "@/hooks/use-regional-format";
import { fetcher } from "@/lib/api/client";
import { ArchivedRow } from "./archived-row";
import { SettingsGroup } from "./settings-list";

const ARCHIVED_KEY = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/history?archived=true&limit=50`;

/** Ids waiting for the delete confirmation. */
type DeleteRequest = readonly string[];

/**
 * Archived chats: search them, restore or delete one, or choose several and do it in one go.
 * Deleting always asks first, because it cannot be undone.
 */
export function ArchivedSection() {
  const { data } = useSWR<ChatHistory>(ARCHIVED_KEY, fetcher);
  const { remove, removeMany, unarchive, unarchiveMany } = useChatActions();
  const format = useRegionalFormat();

  const [query, setQuery] = useState("");
  const [isSelecting, setIsSelecting] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [deleteRequest, setDeleteRequest] = useState<DeleteRequest | null>(null);

  const chats = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (data?.chats ?? []).filter((chat) => chat.title.toLowerCase().includes(needle));
  }, [data, query]);

  const handleQuery = useCallback((event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value), []);

  const handleToggleSelecting = useCallback(() => {
    setIsSelecting((current) => !current);
    setSelected(new Set());
  }, []);

  const handleToggle = useCallback((id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => setSelected(new Set(chats.map((chat) => chat.id))), [chats]);

  const finishSelecting = useCallback(() => {
    setIsSelecting(false);
    setSelected(new Set());
  }, []);

  const handleRestoreSelected = useCallback(async () => {
    await unarchiveMany([...selected]);
    finishSelecting();
  }, [finishSelecting, selected, unarchiveMany]);

  const handleAskDeleteSelected = useCallback(() => setDeleteRequest([...selected]), [selected]);
  const handleAskDeleteOne = useCallback((id: string) => setDeleteRequest([id]), []);

  const handleDeleteDialogChange = useCallback((open: boolean) => {
    if (!open) {
      setDeleteRequest(null);
    }
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    const ids = deleteRequest ?? [];
    setDeleteRequest(null);
    await (ids.length === 1 ? remove(ids[0]) : removeMany(ids));
    finishSelecting();
  }, [deleteRequest, finishSelecting, remove, removeMany]);

  if (!data) {
    return <SettingsLoadingState />;
  }

  if (data.chats.length === 0) {
    return (
      <SettingsEmptyState
        description="Chats you archive from the chat menu show up here."
        icon="archive"
        title="No archived chats"
      />
    );
  }

  const deleteCount = deleteRequest?.length ?? 0;

  return (
    <>
      <div className="flex items-center gap-2">
        <Input
          aria-label="Search archived chats"
          className="flex-1"
          onChange={handleQuery}
          placeholder="Search archived chats"
          type="search"
          value={query}
        />
        <Button onClick={handleToggleSelecting} size="sm" variant="outline">
          {isSelecting ? "Done" : "Select"}
        </Button>
      </div>

      {isSelecting ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleSelectAll} size="sm" variant="ghost">
            Select all
          </Button>
          <span className="flex-1 text-muted-foreground text-xs">{selected.size} selected</span>
          <Button disabled={selected.size === 0} onClick={handleRestoreSelected} size="sm" variant="outline">
            Restore
          </Button>
          <Button
            className="text-destructive"
            disabled={selected.size === 0}
            onClick={handleAskDeleteSelected}
            size="sm"
            variant="outline"
          >
            Delete
          </Button>
        </div>
      ) : null}

      {chats.length === 0 ? (
        <SettingsEmptyState description="Try a different word." icon="archive" title="No chats match" />
      ) : (
        <SettingsGroup>
          <ul className="divide-y divide-border">
            {chats.map((chat) => (
              <ArchivedRow
                id={chat.id}
                isSelected={selected.has(chat.id)}
                isSelecting={isSelecting}
                key={chat.id}
                onDelete={handleAskDeleteOne}
                onRestore={unarchive}
                onToggle={handleToggle}
                startedOn={format.date(new Date(chat.createdAt))}
                title={chat.title}
              />
            ))}
          </ul>
        </SettingsGroup>
      )}

      <SettingsConfirmDialog
        confirmLabel="Delete"
        description="This cannot be undone. The chat and its messages will be removed."
        onConfirm={handleConfirmDelete}
        onOpenChange={handleDeleteDialogChange}
        open={deleteCount > 0}
        title={deleteCount === 1 ? "Delete this chat?" : `Delete ${deleteCount} chats?`}
      />
    </>
  );
}
