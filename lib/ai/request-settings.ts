import { getMemories } from "@/lib/memory";
import { getPreferences } from "@/lib/preferences";

/**
 * What the person chose in Settings that travels with each message: how long and in which language
 * answers should be, whether the chat gets a title, and the saved memories (only when memory is on).
 */
export function collectAiSettings() {
  const { autoTitles, memoryEnabled, responseLanguage, responseLength } = getPreferences();

  return {
    autoTitles,
    memories: memoryEnabled ? getMemories().map((memory) => memory.text) : [],
    responseLanguage,
    responseLength,
  };
}
