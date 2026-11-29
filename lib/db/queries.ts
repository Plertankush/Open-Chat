import type { ArtifactKind } from "@/components/chat/artifact";
import type { ArtifactStyle } from "../artifacts/style";
import { generateUUID } from "../utils";
import { PlanwiseError } from "../errors";
import type {
  Chat,
  Cluster,
  DBMessage,
  Document,
  LibraryItem,
  Suggestion,
  Visibility,
} from "./schema";

/**
 * Browser data layer used while Planwise is frontend-only.
 *
 * Every function keeps the signature a real database layer would have, so the API routes in
 * `lib/api/routes` do not change when this file is replaced. Records are kept in memory and
 * mirrored to `localStorage`, so chats survive a page refresh on the same device.
 */

const STORAGE_KEY = "planwise:data:v1";

export type Store = {
  chats: Map<string, Chat>;
  clusters: Map<string, Cluster>;
  libraryItems: Map<string, LibraryItem>;
  messages: Map<string, DBMessage>;
  documents: Document[];
  suggestions: Suggestion[];
};

/** What is written to `localStorage`: the same records, with dates as ISO strings. */
type Snapshot = {
  chats: (Omit<Chat, "createdAt"> & { createdAt: string })[];
  clusters?: (Omit<Cluster, "createdAt" | "updatedAt" | "facts"> & {
    createdAt: string;
    /** Missing in data saved before facts existed. */
    facts?: Record<string, string>;
    updatedAt?: string;
  })[];
  libraryItems?: (Omit<LibraryItem, "createdAt" | "openedAt"> & {
    createdAt: string;
    openedAt?: string | null;
  })[];
  messages: (Omit<DBMessage, "createdAt"> & { createdAt: string })[];
  documents: (Omit<Document, "createdAt"> & { createdAt: string })[];
  suggestions: (Omit<Suggestion, "createdAt" | "documentCreatedAt"> & {
    createdAt: string;
    documentCreatedAt: string;
  })[];
};

let store: Store | null = null;

export const byCreatedAtAsc = <T extends { createdAt: Date }>(a: T, b: T) =>
  a.createdAt.getTime() - b.createdAt.getTime();

export const byCreatedAtDesc = <T extends { createdAt: Date }>(a: T, b: T) =>
  b.createdAt.getTime() - a.createdAt.getTime();

function createEmptyStore(): Store {
  return {
    chats: new Map(),
    clusters: new Map(),
    documents: [],
    libraryItems: new Map(),
    messages: new Map(),
    suggestions: [],
  };
}

function readSnapshot(): Snapshot | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Snapshot) : null;
  } catch {
    return null;
  }
}

function restoreStore(snapshot: Snapshot): Store {
  return {
    chats: new Map(
      snapshot.chats.map((chat) => [
        chat.id,
        {
          ...chat,
          // Chats saved before pinning and archiving existed have neither flag.
          archived: chat.archived ?? false,
          clusterId: chat.clusterId ?? null,
          createdAt: new Date(chat.createdAt),
          pinned: chat.pinned ?? false,
        },
      ])
    ),
    clusters: new Map(
      (snapshot.clusters ?? []).map((cluster) => [
        cluster.id,
        {
          ...cluster,
          createdAt: new Date(cluster.createdAt),
          facts: cluster.facts ?? {},
          updatedAt: new Date(cluster.updatedAt ?? cluster.createdAt),
        },
      ])
    ),
    documents: snapshot.documents.map((document) => ({
      ...document,
      createdAt: new Date(document.createdAt),
    })),
    libraryItems: new Map(
      (snapshot.libraryItems ?? [])
        // Notes and links from an older version have no `name`: they are dropped.
        .filter((item) => typeof item.name === "string")
        .map((item) => [
          item.id,
          {
            ...item,
            createdAt: new Date(item.createdAt),
            openedAt: item.openedAt ? new Date(item.openedAt) : null,
          },
        ])
    ),
    messages: new Map(
      snapshot.messages.map((message) => [
        message.id,
        { ...message, createdAt: new Date(message.createdAt) },
      ])
    ),
    suggestions: snapshot.suggestions.map((suggestion) => ({
      ...suggestion,
      createdAt: new Date(suggestion.createdAt),
      documentCreatedAt: new Date(suggestion.documentCreatedAt),
    })),
  };
}

/** The shared record store. `cluster-queries.ts` and `library-queries.ts` read and write it too. */
export function getStore(): Store {
  if (!store) {
    const snapshot = readSnapshot();
    store = snapshot ? restoreStore(snapshot) : createEmptyStore();
  }
  return store;
}

/** Writes the current records to `localStorage`. Storage can be full or blocked, so it never throws. */
export function persist() {
  if (typeof window === "undefined" || !store) {
    return;
  }

  const snapshot = {
    chats: [...store.chats.values()],
    clusters: [...store.clusters.values()],
    documents: store.documents,
    libraryItems: [...store.libraryItems.values()],
    messages: [...store.messages.values()],
    suggestions: store.suggestions,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // The in-memory copy stays valid for this session.
  }
}

function removeMessages(shouldRemove: (message: DBMessage) => boolean) {
  const { messages } = getStore();

  for (const [id, message] of messages) {
    if (shouldRemove(message)) {
      messages.delete(id);
    }
  }
}

export async function saveChat({
  id,
  userId,
  title,
  visibility,
  clusterId = null,
}: {
  id: string;
  userId: string;
  title: string;
  visibility: Visibility;
  clusterId?: string | null;
}) {
  const chat: Chat = {
    archived: false,
    clusterId,
    createdAt: new Date(),
    id,
    pinned: false,
    title,
    userId,
    visibility,
  };
  getStore().chats.set(id, chat);
  persist();
  return chat;
}

export async function deleteChatById({ id }: { id: string }) {
  const { chats } = getStore();
  const deletedChat = chats.get(id);

  removeMessages((message) => message.chatId === id);
  chats.delete(id);
  persist();

  return deletedChat;
}

export async function deleteAllChatsByUserId({ userId }: { userId: string }) {
  const chatIds = [...getStore().chats.values()]
    .filter((chat) => chat.userId === userId)
    .map((chat) => chat.id);

  for (const chatId of chatIds) {
    await deleteChatById({ id: chatId });
  }

  return { deletedCount: chatIds.length };
}

export async function getChatsByUserId({
  id,
  limit,
  startingAfter,
  endingBefore,
  archived = false,
}: {
  id: string;
  limit: number;
  startingAfter: string | null;
  endingBefore: string | null;
  /** `true` lists archived chats, `false` (default) lists the rest. */
  archived?: boolean;
}) {
  const { chats } = getStore();
  const userChats = [...chats.values()]
    .filter((chat) => chat.userId === id && chat.archived === archived)
    .sort(byCreatedAtDesc);

  const pivotId = startingAfter ?? endingBefore;
  let candidates = userChats;

  if (pivotId) {
    const pivot = chats.get(pivotId);
    if (!pivot) {
      throw new PlanwiseError(
        "not_found:database",
        `Chat with id ${pivotId} not found`
      );
    }
    const pivotTime = pivot.createdAt.getTime();
    candidates = userChats.filter((chat) =>
      startingAfter
        ? chat.createdAt.getTime() > pivotTime
        : chat.createdAt.getTime() < pivotTime
    );
  }

  const hasMore = candidates.length > limit;

  return {
    chats: hasMore ? candidates.slice(0, limit) : candidates,
    hasMore,
  };
}

export async function getChatById({ id }: { id: string }) {
  return getStore().chats.get(id) ?? null;
}

export async function updateChatVisibilityById({
  chatId,
  visibility,
}: {
  chatId: string;
  visibility: "private" | "public";
}) {
  const chat = getStore().chats.get(chatId);
  if (chat) {
    chat.visibility = visibility;
    persist();
  }
}

export async function updateChatTitleById({
  chatId,
  title,
}: {
  chatId: string;
  title: string;
}) {
  const chat = getStore().chats.get(chatId);
  if (chat) {
    chat.title = title;
    persist();
  }
}

/**
 * Starts a new chat that holds a copy of `chatId` up to and including the message `messageId`.
 * Returns the new chat.
 */
export async function branchChatAtMessage({
  chatId,
  messageId,
}: {
  chatId: string;
  messageId: string;
}) {
  const { chats, messages } = getStore();
  const source = chats.get(chatId);
  const chatMessages = [...messages.values()]
    .filter((message) => message.chatId === chatId)
    .sort(byCreatedAtAsc);
  const lastIndex = chatMessages.findIndex((message) => message.id === messageId);

  if (!source || lastIndex === -1) {
    throw new PlanwiseError("not_found:chat");
  }

  const branch = await saveChat({
    clusterId: source.clusterId,
    id: generateUUID(),
    title: `Branch: ${source.title}`,
    userId: source.userId,
    visibility: source.visibility,
  });

  await saveMessages({
    messages: chatMessages.slice(0, lastIndex + 1).map((message) => ({
      ...message,
      chatId: branch.id,
      id: generateUUID(),
    })),
  });

  return branch;
}

/** Changes the pinned flag, the archived flag and/or the cluster of a chat. Fields left out stay as they are. */
export async function updateChatFlagsById({
  chatId,
  pinned,
  archived,
  clusterId,
}: {
  chatId: string;
  pinned?: boolean;
  archived?: boolean;
  /** A cluster id adds the chat to that cluster, `null` takes it out, and `undefined` leaves it. */
  clusterId?: string | null;
}) {
  const chat = getStore().chats.get(chatId);
  if (chat) {
    chat.pinned = pinned ?? chat.pinned;
    chat.archived = archived ?? chat.archived;
    chat.clusterId = clusterId === undefined ? chat.clusterId : clusterId;
    persist();
  }
  return chat ?? null;
}

export async function saveMessages({ messages }: { messages: DBMessage[] }) {
  const { messages: stored } = getStore();

  for (const message of messages) {
    stored.set(message.id, message);
  }
  persist();
}

export async function updateMessage({
  id,
  parts,
}: {
  id: string;
  parts: DBMessage["parts"];
}) {
  const message = getStore().messages.get(id);
  if (message) {
    message.parts = parts;
    persist();
  }
}

export async function getMessagesByChatId({ id }: { id: string }) {
  return [...getStore().messages.values()]
    .filter((message) => message.chatId === id)
    .sort(byCreatedAtAsc);
}

export async function getMessageById({ id }: { id: string }) {
  const message = getStore().messages.get(id);
  return message ? [message] : [];
}

export async function deleteMessagesByChatIdAfterTimestamp({
  chatId,
  timestamp,
}: {
  chatId: string;
  timestamp: Date;
}) {
  removeMessages(
    (message) =>
      message.chatId === chatId &&
      message.createdAt.getTime() >= timestamp.getTime()
  );
  persist();
}

/** What a version records besides its text. The look, type and locks carry over from the earlier version when not given. */
export type DocumentMeta = Pick<Document, "typeId" | "style" | "source" | "prompt" | "label" | "lockedSections">;

export async function saveDocument({
  id,
  title,
  kind,
  content,
  userId,
  chatId = null,
  meta = {},
}: {
  id: string;
  title: string;
  kind: ArtifactKind;
  content: string;
  userId: string;
  chatId?: string | null;
  meta?: DocumentMeta;
}) {
  const createdAt = new Date();
  const previous = await getDocumentById({ id });
  const document: Document = {
    chatId,
    content,
    createdAt,
    id,
    kind,
    lockedSections: meta.lockedSections ?? previous?.lockedSections ?? null,
    label: meta.label ?? null,
    prompt: meta.prompt ?? null,
    source: meta.source ?? null,
    style: meta.style ?? previous?.style ?? null,
    title,
    typeId: meta.typeId ?? previous?.typeId ?? null,
    updatedAt: createdAt.toISOString(),
    userId,
  };
  getStore().documents.push(document);
  persist();
  return [document];
}

export async function getDocumentsById({ id }: { id: string }) {
  return getStore()
    .documents.filter((document) => document.id === id)
    .sort(byCreatedAtAsc);
}

/** The newest version of every document a person owns, newest first. */
export async function getLatestDocumentsByUserId({
  userId,
}: {
  userId: string;
}) {
  const latestById = new Map<string, Document>();

  for (const document of getStore().documents) {
    const current = latestById.get(document.id);
    if (
      document.userId === userId &&
      (!current || document.createdAt > current.createdAt)
    ) {
      latestById.set(document.id, document);
    }
  }

  return [...latestById.values()].sort(byCreatedAtDesc);
}

/** Renames an artifact: every version of it gets the new title. */
export async function renameDocumentsById({ id, title }: { id: string; title: string }) {
  for (const document of getStore().documents) {
    if (document.id === id) {
      document.title = title;
    }
  }
  persist();
}

/** Deletes an artifact with all its versions. */
export async function deleteAllDocumentsById({ id }: { id: string }) {
  const store = getStore();
  store.documents = store.documents.filter((document) => document.id !== id);
  persist();
}

export async function getDocumentById({ id }: { id: string }) {
  return getStore()
    .documents.filter((document) => document.id === id)
    .sort(byCreatedAtDesc)[0];
}

export async function updateDocumentContent({
  id,
  content,
}: {
  id: string;
  content: string;
}) {
  const latest = await getDocumentById({ id });
  if (!latest) {
    throw new PlanwiseError("not_found:database", "Document not found");
  }

  latest.content = content;
  latest.updatedAt = new Date().toISOString();
  persist();
  return [latest];
}

/** Changes what belongs to the whole artifact (its look, its locked sections) on every version, without adding a version. */
export async function updateDocumentsMeta({ id, style, lockedSections }: { id: string; style?: ArtifactStyle; lockedSections?: string[] }) {
  for (const document of getStore().documents) {
    if (document.id === id) {
      document.style = style ?? document.style;
      document.lockedSections = lockedSections ?? document.lockedSections;
    }
  }
  persist();
}

/** Names one version, or clears the name when the label is empty. */
export async function labelDocumentVersion({ id, createdAt, label }: { id: string; createdAt: string; label: string }) {
  const target = getStore().documents.find((document) => document.id === id && new Date(document.createdAt).toISOString() === createdAt);
  if (target) {
    target.label = label.trim() === "" ? null : label.trim();
    persist();
  }
}

export async function deleteDocumentsByIdAfterTimestamp({
  id,
  timestamp,
}: {
  id: string;
  timestamp: Date;
}) {
  const current = getStore();
  const cutoff = timestamp.getTime();

  current.suggestions = current.suggestions.filter(
    (suggestion) =>
      !(
        suggestion.documentId === id &&
        suggestion.documentCreatedAt.getTime() > cutoff
      )
  );

  const deleted = current.documents.filter(
    (document) => document.id === id && document.createdAt.getTime() > cutoff
  );
  current.documents = current.documents.filter(
    (document) => !deleted.includes(document)
  );
  persist();

  return deleted;
}

export async function saveSuggestions({
  suggestions,
}: {
  suggestions: Suggestion[];
}) {
  getStore().suggestions.push(...suggestions);
  persist();
}

export async function getSuggestionsByDocumentId({
  documentId,
}: {
  documentId: string;
}) {
  return getStore().suggestions.filter(
    (suggestion) => suggestion.documentId === documentId
  );
}
