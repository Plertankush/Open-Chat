import { generateUUID } from "@/lib/utils";
import { SEED_PROJECTS } from "./seed";
import type {
  Project,
  ProjectFile,
  ProjectFolder,
  ProjectsData,
} from "./types";

/** Browser-side store for projects (localStorage). Replace with API calls when a backend exists. */

const STORAGE_KEY = "planwise:projects:v2";

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: ProjectsData | null = null;

function read(): ProjectsData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as ProjectsData;
    }
  } catch {
    // Blocked or invalid storage: start from the example workspace.
  }
  return SEED_PROJECTS;
}

export function getProjects(): ProjectsData {
  if (typeof window === "undefined") {
    return SEED_PROJECTS;
  }
  if (!cache) {
    cache = read();
  }
  return cache;
}

export function getServerProjects(): ProjectsData {
  return SEED_PROJECTS;
}

function commit(next: ProjectsData): void {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Not saved this time. It still shows until the page closes.
  }
  for (const listener of listeners) {
    listener();
  }
}

export function addProject(name: string): Project {
  const created: Project = { id: generateUUID(), name };
  const current = getProjects();
  commit({ ...current, projects: [...current.projects, created] });
  return created;
}

export function addFolder(
  name: string,
  parentId: string | null,
  projectId: string
): ProjectFolder {
  const created: ProjectFolder = {
    id: generateUUID(),
    name,
    parentId,
    projectId,
  };
  const current = getProjects();
  commit({ ...current, folders: [...current.folders, created] });
  return created;
}

export function addFile(name: string, folderId: string): ProjectFile {
  const created: ProjectFile = {
    addedAt: new Date().toISOString().slice(0, 10),
    addedBy: "you",
    folderId,
    id: generateUUID(),
    name,
    tags: [],
  };
  const current = getProjects();
  commit({ ...current, files: [...current.files, created] });
  return created;
}

export function subscribeProjects(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
