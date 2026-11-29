import { LOCAL_USER } from "@/lib/auth";
import type {
  ProjectFile,
  ProjectFolder,
  ProjectsData,
} from "./types";

const WEBSITE_PROJECT = "project-website";
const NOTES_PROJECT = "project-notes";

const folder = (
  id: string,
  name: string,
  parentId: string | null,
  projectId = WEBSITE_PROJECT
): ProjectFolder => ({ id, name, parentId, projectId });

const file = (
  id: string,
  name: string,
  folderId: string,
  tags: string[],
  addedAt: string
): ProjectFile => ({
  addedAt,
  addedBy: LOCAL_USER.email,
  folderId,
  id,
  name,
  tags,
});

/** Example projects shown the first time, so the structure is visible. */
export const SEED_PROJECTS: ProjectsData = {
  files: [
    file("file-brief", "Project-Brief.md", "folder-docs", ["locked"], "2026-11-02"),
    file("file-goals", "Goals.md", "folder-docs", ["draft"], "2026-11-04"),
    file("file-pages", "Page-List.md", "folder-content", ["draft"], "2026-11-05"),
    file("file-copy", "Home-Page-Copy.md", "folder-content", ["locked"], "2026-11-05"),
    file("file-colors", "Colors-and-Fonts.md", "folder-design", ["draft"], "2026-11-07"),
    file("file-examples", "Example-Sites.md", "folder-research", ["research"], "2026-11-03"),
    file("file-checklist", "Launch-Checklist.md", "folder-docs", ["draft"], "2026-11-10"),
    file("file-reading", "Reading-List.md", "folder-books", ["research"], "2026-11-09"),
    file("file-summary", "Chapter-Summaries.md", "folder-books", ["draft"], "2026-11-10"),
  ],
  folders: [
    folder("folder-docs", "Documents", null),
    folder("folder-content", "Content", "folder-docs"),
    folder("folder-design", "Design", "folder-docs"),
    folder("folder-research", "Research", null),
    folder("folder-books", "Books", null, NOTES_PROJECT),
  ],
  projects: [
    { id: WEBSITE_PROJECT, name: "Website redesign" },
    { id: NOTES_PROJECT, name: "Study notes" },
  ],
};
