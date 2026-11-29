"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { ChatActionsMenu } from "@/components/chat/chat-actions-menu";
import { Icon } from "@/components/icons/icon";
import { ListCard, SectionList } from "@/components/shared/section-list";
import { SectionPage } from "@/components/shared/section-page";
import { UnderlineTabs } from "@/components/shared/underline-tabs";
import { Button } from "@/components/ui/button";
import { useArtifacts } from "@/hooks/use-artifacts";
import { useCluster } from "@/hooks/use-cluster";
import type { Chat, ClusterFile } from "@/lib/db/schema";
import { timeAgo } from "@/lib/time-ago";
import { ClusterMenu } from "./cluster-menu";
import { FilesCard, InstructionsCard, MemoryCard } from "./cluster-sections";
import { FactsCard } from "./facts-card";

const TABS = ["Chats", "Files", "Settings"] as const;
type Tab = (typeof TABS)[number];

/** The tab named in the address (`?tab=Files`), or the first tab. Keeps the tab after a refresh or Back. */
function parseTab(value: string | null): Tab {
  return TABS.find((tab) => tab === value) ?? TABS[0];
}

function ChatRow({ chat }: { chat: Chat }) {
  return (
    <ListCard className="flex items-center">
      <Link
        className="flex min-w-0 flex-1 items-center gap-3 p-3 transition-colors hover:bg-accent"
        href={`/chat/${chat.id}`}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium text-sm">{chat.title}</span>
          <span className="text-muted-foreground text-xs">
            {timeAgo(chat.createdAt)}
          </span>
        </span>
        {chat.pinned ? <Icon className="size-4 shrink-0" name="pin" /> : null}
      </Link>
      <ChatActionsMenu chat={chat}>
        <Button
          aria-label={`Options for ${chat.title}`}
          className="mr-2"
          size="icon-sm"
          variant="ghost"
        >
          <Icon className="size-5" name="more" />
        </Button>
      </ChatActionsMenu>
    </ListCard>
  );
}

function ChatsTab({ chats, clusterId }: { chats: Chat[]; clusterId: string }) {
  if (chats.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <Icon className="size-8" name="chat" />
        <p className="font-medium text-sm">No chats in this cluster yet</p>
        <p className="max-w-xs text-muted-foreground text-sm">
          Start a chat here, or move an old chat in from its 3-dot menu.
        </p>
        <Button asChild>
          <Link href={`/?cluster=${clusterId}`}>New chat</Link>
        </Button>
      </div>
    );
  }

  return (
    <SectionList>
      {chats.map((chat) => (
        <ChatRow chat={chat} key={chat.id} />
      ))}
    </SectionList>
  );
}

/** One cluster: header, then the tabs Chats, Files and Settings (instructions and memory shared by every chat inside), and a button to start a new chat in it. */
export function ClusterPage() {
  const { id } = useParams<{ id: string }>();
  const { chats, cluster, isLoading, isMissing, remove, update } = useCluster(id);
  const { documents } = useArtifacts();
  const router = useRouter();
  const pathname = usePathname();
  const tab = parseTab(useSearchParams().get("tab"));

  const handleTabChange = useCallback(
    (next: Tab) => {
      router.replace(`${pathname}?tab=${next}`, { scroll: false });
    },
    [pathname, router]
  );

  const handleRename = useCallback(
    (name: string) => {
      update({ name });
    },
    [update]
  );
  const handleSaveInstructions = useCallback(
    (instructions: string) => {
      update({ instructions });
    },
    [update]
  );
  const handleFilesChange = useCallback(
    (files: ClusterFile[]) => {
      update({ files });
    },
    [update]
  );
  const handleFactsChange = useCallback(
    (facts: Record<string, string>) => {
      update({ facts });
    },
    [update]
  );
  /** The artifacts saved from this cluster's chats, which the facts are checked against. */
  const clusterArtifacts = useMemo(() => {
    const chatIds = new Set(chats.map((chat) => chat.id));
    return documents
      .filter((document) => document.chatId && chatIds.has(document.chatId))
      .map((document) => ({ content: document.content ?? "", title: document.title }));
  }, [chats, documents]);
  const handleMemoryChange = useCallback(
    (memory: string[]) => {
      update({ memory });
    },
    [update]
  );

  if (isMissing) {
    return (
      <SectionPage title="Cluster not found">
        <Button asChild className="w-fit">
          <Link href="/clusters">All clusters</Link>
        </Button>
      </SectionPage>
    );
  }

  if (isLoading || !cluster) {
    return <SectionPage icon="clusters" title="Cluster">{null}</SectionPage>;
  }

  return (
    <SectionPage
      action={
        <ClusterMenu
          name={cluster.name}
          onDelete={remove}
          onRename={handleRename}
        />
      }
      description={`${cluster.chatCount} ${cluster.chatCount === 1 ? "chat" : "chats"} • Updated ${timeAgo(cluster.updatedAt)}`}
      icon="clusters"
      title={cluster.name}
    >
      <UnderlineTabs onChange={handleTabChange} tabs={TABS} value={tab} />

      {tab === "Chats" ? (
        <ChatsTab chats={chats} clusterId={cluster.id} />
      ) : null}
      {tab === "Files" ? (
        <FilesCard files={cluster.files} onChange={handleFilesChange} />
      ) : null}
      {tab === "Settings" ? (
        <div className="flex flex-col gap-3">
          <InstructionsCard
            instructions={cluster.instructions}
            onSave={handleSaveInstructions}
          />
          <FactsCard artifacts={clusterArtifacts} facts={cluster.facts} onChange={handleFactsChange} />
          <MemoryCard memory={cluster.memory} onChange={handleMemoryChange} />
        </div>
      ) : null}

      <Button
        asChild
        className="fixed right-5 bottom-6 z-10 h-12 rounded-full px-5 shadow-lg"
      >
        <Link href={`/?cluster=${cluster.id}`}>
          <Icon className="size-5" name="plus" />
          New chat
        </Link>
      </Button>
    </SectionPage>
  );
}
