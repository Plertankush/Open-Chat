"use client";

import { useSyncExternalStore } from "react";
import { getMemories, getServerMemories, type MemoryItem, subscribeMemories } from "@/lib/memory";

/** The saved personal memories, newest first. Updates when one is added, changed or deleted. */
export function useMemories(): MemoryItem[] {
  return useSyncExternalStore(subscribeMemories, getMemories, getServerMemories);
}
