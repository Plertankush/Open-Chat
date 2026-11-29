"use client";

import { useSyncExternalStore } from "react";
import {
  getProjects,
  getServerProjects,
  subscribeProjects,
} from "@/lib/projects/store";
import type { ProjectsData } from "@/lib/projects/types";

/** The saved folders and files. Updates every component using it when something changes. */
export function useProjects(): ProjectsData {
  return useSyncExternalStore(
    subscribeProjects,
    getProjects,
    getServerProjects
  );
}
