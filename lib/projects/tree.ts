import type { ProjectFile, ProjectFolder, ProjectsData } from "./types";

/** Folders directly inside `parentId` (`null` = top level), in the order they were created. */
export function childFolders(
  folders: ProjectFolder[],
  parentId: string | null
): ProjectFolder[] {
  return folders.filter((folder) => folder.parentId === parentId);
}

/** The folder itself plus every folder below it. */
export function folderAndDescendantIds(
  folders: ProjectFolder[],
  folderId: string
): string[] {
  const ids = [folderId];
  for (const child of childFolders(folders, folderId)) {
    ids.push(...folderAndDescendantIds(folders, child.id));
  }
  return ids;
}

/** Number of files in a folder, counting the folders below it. */
export function countFiles(data: ProjectsData, folderId: string): number {
  const ids = new Set(folderAndDescendantIds(data.folders, folderId));
  return data.files.filter((file) => ids.has(file.folderId)).length;
}

/** Tags used by files, with how many files use each one. */
export function tagCounts(files: ProjectFile[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const file of files) {
    for (const tag of file.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/** Folders and files of one project, for the project list. */
export function projectTotals(
  data: ProjectsData,
  projectId: string
): { folders: number; files: number } {
  const folders = data.folders.filter((folder) => folder.projectId === projectId);
  const ids = new Set(folders.map((folder) => folder.id));
  return {
    files: data.files.filter((file) => ids.has(file.folderId)).length,
    folders: folders.length,
  };
}

/** The part of the data that belongs to one project. */
export function scopeToProject(
  data: ProjectsData,
  projectId: string
): ProjectsData {
  const folders = data.folders.filter((folder) => folder.projectId === projectId);
  const ids = new Set(folders.map((folder) => folder.id));
  return {
    files: data.files.filter((file) => ids.has(file.folderId)),
    folders,
    projects: data.projects,
  };
}
