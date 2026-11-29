import { generateUUID } from "../utils";
import { byCreatedAtDesc, getStore, persist } from "./queries";
import type { LibraryItem } from "./schema";

/** Data layer for the Library (uploaded files and photos). Same store and rules as `queries.ts`. */

export async function saveLibraryItem({
  userId,
  ...details
}: {
  userId: string;
} & Pick<LibraryItem, "name" | "size" | "mimeType" | "thumbnail">) {
  const item: LibraryItem = {
    ...details,
    createdAt: new Date(),
    id: generateUUID(),
    openedAt: null,
    userId,
  };
  getStore().libraryItems.set(item.id, item);
  persist();
  return item;
}

export async function getLibraryItemsByUserId({ userId }: { userId: string }) {
  return [...getStore().libraryItems.values()]
    .filter((item) => item.userId === userId)
    .sort(byCreatedAtDesc);
}

export async function getLibraryItemById({ id }: { id: string }) {
  return getStore().libraryItems.get(id) ?? null;
}

/** Renames a file, or marks it as just opened. */
export async function updateLibraryItemById({
  id,
  name,
  opened,
}: {
  id: string;
  name?: string;
  opened?: boolean;
}) {
  const item = getStore().libraryItems.get(id);

  if (!item) {
    return null;
  }
  if (name !== undefined) {
    item.name = name;
  }
  if (opened) {
    item.openedAt = new Date();
  }
  persist();
  return item;
}

export async function deleteLibraryItemById({ id }: { id: string }) {
  getStore().libraryItems.delete(id);
  persist();
}
