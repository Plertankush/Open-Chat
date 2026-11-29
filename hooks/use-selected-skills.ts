"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getPreferences, setPreference } from "@/lib/preferences";
import { resolveActiveSkills } from "@/lib/skills";

/**
 * Skills picked for the chat in front of the person. Kept in memory only: they stay while the
 * person moves around the app, and are gone after a reload. Nothing is picked automatically.
 */
let selectedIds: readonly string[] = [];
const listeners = new Set<() => void>();

const MAX_RECENT_SKILLS = 5;

function setSelected(next: readonly string[]) {
  selectedIds = next;
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => selectedIds;
const getServerSnapshot = (): readonly string[] => [];

/** Ids of the skills picked right now. For code outside React, such as the chat request. */
export function getSelectedSkillIds(): readonly string[] {
  return selectedIds;
}

/** Remembers skills as recently used (newest first, at most five). Call when a message is sent with them. */
export function rememberRecentSkills(ids: readonly string[]): void {
  const { recentSkills } = getPreferences();
  const next = [...ids, ...recentSkills.filter((id) => !ids.includes(id))].slice(
    0,
    MAX_RECENT_SKILLS
  );
  setPreference("recentSkills", next);
}

/**
 * The skills to send with a chat message: only picked skills that still exist and are switched on.
 * Also remembers them as recently used.
 */
export function collectSkillsForRequest() {
  const skills = resolveActiveSkills(selectedIds, getPreferences());

  if (skills.length > 0) {
    rememberRecentSkills(skills.map((skill) => skill.id));
  }

  return skills.map(({ description, instructions, name }) => ({
    description,
    instructions,
    name,
  }));
}

/** The picked skills plus ways to change them: toggle one, remove one, clear all, or pick only one. */
export function useSelectedSkills() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: string) => {
    setSelected(
      selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id]
    );
  }, []);

  const remove = useCallback((id: string) => {
    setSelected(selectedIds.filter((selected) => selected !== id));
  }, []);

  const clear = useCallback(() => setSelected([]), []);

  const selectOnly = useCallback((id: string) => setSelected([id]), []);

  return { clear, ids, remove, selectOnly, toggle };
}
