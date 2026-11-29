import { LOCAL_USER } from "@/lib/auth";
import type {
  ProjectFile,
  ProjectFolder,
  ProjectsData,
} from "./types";

const PLANWISE_PROJECT = "project-planwise";
const MARKETPLACE_PROJECT = "project-marketplace";

const folder = (
  id: string,
  name: string,
  parentId: string | null,
  projectId = PLANWISE_PROJECT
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
    file("file-vision", "Product-Vision.md", "folder-plan", ["locked"], "2026-11-02"),
    file("file-scope", "MVP-Scope.md", "folder-plan", ["draft"], "2026-11-04"),
    file("file-stories", "User-Stories.md", "folder-requirements", ["draft"], "2026-11-05"),
    file("file-features", "Feature-List.md", "folder-requirements", ["locked"], "2026-11-05"),
    file("file-blueprint", "System-Blueprint.md", "folder-architecture", ["draft"], "2026-11-07"),
    file("file-stack", "Stack-Comparison.md", "folder-stack", ["research"], "2026-11-08"),
    file("file-risks", "Risk-Register.md", "folder-risks", ["draft"], "2026-11-09"),
    file("file-competitors", "Competitor-Notes.md", "folder-research", ["research"], "2026-11-03"),
    file("file-handoff", "Developer-Handoff.md", "folder-handoff", ["draft"], "2026-11-10"),
    file("file-pitch", "One-Page-Pitch.md", "folder-idea", ["draft"], "2026-11-09"),
    file("file-onboarding", "Seller-Onboarding.md", "folder-sellers", ["research"], "2026-11-10"),
  ],
  folders: [
    folder("folder-plan", "Product plan", null),
    folder("folder-requirements", "Requirements", "folder-plan"),
    folder("folder-architecture", "Architecture", "folder-plan"),
    folder("folder-stack", "Stack options", "folder-architecture"),
    folder("folder-risks", "Risks", "folder-plan"),
    folder("folder-research", "Research", null),
    folder("folder-handoff", "Handoff", null),
    folder("folder-idea", "Idea notes", null, MARKETPLACE_PROJECT),
    folder("folder-sellers", "Seller flow", "folder-idea", MARKETPLACE_PROJECT),
  ],
  projects: [
    { id: PLANWISE_PROJECT, name: "Planwise app" },
    { id: MARKETPLACE_PROJECT, name: "Marketplace idea" },
  ],
};
