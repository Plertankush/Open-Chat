import { createLocalStore } from "@/lib/local-store";

/** One thing Planwise remembers about the person. Personal memory only: cluster notes live in the cluster. */
export type MemoryItem = {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
};

export const MAX_MEMORY_LENGTH = 500;

const isMemoryItem = (item: unknown): item is MemoryItem =>
  typeof item === "object" &&
  item !== null &&
  typeof (item as MemoryItem).id === "string" &&
  typeof (item as MemoryItem).text === "string" &&
  typeof (item as MemoryItem).createdAt === "string" &&
  typeof (item as MemoryItem).updatedAt === "string";

const store = createLocalStore<MemoryItem[]>("planwise:memories:v1", [], (saved) =>
  Array.isArray(saved) ? saved.filter(isMemoryItem) : null
);

export const getMemories = store.get;
export const getServerMemories = store.getServer;
export const subscribeMemories = store.subscribe;

/** Saves a new memory at the top of the list. Empty text is ignored. */
export function addMemory(text: string): void {
  const trimmed = text.trim().slice(0, MAX_MEMORY_LENGTH);
  if (!trimmed) {
    return;
  }
  const now = new Date().toISOString();
  store.set([{ createdAt: now, id: crypto.randomUUID(), text: trimmed, updatedAt: now }, ...store.get()]);
}

/** Changes the words of a memory. Empty text is ignored. */
export function updateMemory(id: string, text: string): void {
  const trimmed = text.trim().slice(0, MAX_MEMORY_LENGTH);
  if (!trimmed) {
    return;
  }
  const now = new Date().toISOString();
  store.set(store.get().map((item) => (item.id === id ? { ...item, text: trimmed, updatedAt: now } : item)));
}

export function deleteMemory(id: string): void {
  store.set(store.get().filter((item) => item.id !== id));
}

export function clearMemories(): void {
  store.set([]);
}
