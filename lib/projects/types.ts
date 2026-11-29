/** Data model of the Projects page: a tree of folders, each holding files. Saved in this browser for now. */

export type Project = {
  id: string;
  name: string;
};

export type ProjectFolder = {
  id: string;
  name: string;
  /** Project this folder belongs to. */
  projectId: string;
  /** Folder this one sits in. `null` means top level. */
  parentId: string | null;
};

export type ProjectFile = {
  id: string;
  name: string;
  folderId: string;
  tags: string[];
  addedBy: string;
  /** ISO date string. */
  addedAt: string;
};

export type ProjectsData = {
  projects: Project[];
  folders: ProjectFolder[];
  files: ProjectFile[];
};
