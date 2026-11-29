import { getStore } from "@/lib/db/queries";
import { deleteAllFiles } from "@/lib/file-store";
import { getMemories } from "@/lib/memory";
import { getPreferences } from "@/lib/preferences";
import { getProjects } from "@/lib/projects/store";

const LOCAL_KEY_PREFIX = "planwise:";
/** The key `next-themes` saves the light / dark choice under. */
const THEME_KEY = "theme";

/** What an export holds. `conversations` has only the chats and their messages. */
export type ExportScope = "conversations" | "everything";

/** A JSON copy of what is saved in this browser. Uploaded file contents are not included, only their names and sizes. */
export function buildDataExport(scope: ExportScope): Blob {
  const { chats, messages, documents, clusters, libraryItems } = getStore();

  const conversations = [...chats.values()].map((chat) => ({
    ...chat,
    messages: [...messages.values()].filter((message) => message.chatId === chat.id),
  }));

  const data =
    scope === "conversations"
      ? { conversations }
      : {
          artifacts: documents,
          clusters: [...clusters.values()],
          conversations,
          libraryFiles: [...libraryItems.values()],
          memories: getMemories(),
          preferences: getPreferences(),
          projects: getProjects(),
        };

  return new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)], {
    type: "application/json",
  });
}

/** Deletes everything Planwise saved in this browser: records, settings, memories and uploaded files. The caller reloads the page afterwards. */
export async function eraseDeviceData(): Promise<void> {
  const keys = Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index));

  for (const key of keys) {
    if (key?.startsWith(LOCAL_KEY_PREFIX) || key === THEME_KEY) {
      window.localStorage.removeItem(key);
    }
  }
  await deleteAllFiles();
}
