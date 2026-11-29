"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProjects } from "@/hooks/use-projects";
import { addFile, addFolder } from "@/lib/projects/store";
import { childFolders, countFiles, scopeToProject } from "@/lib/projects/tree";
import type { Project, ProjectsData } from "@/lib/projects/types";
import { FilesTable } from "./files-table";
import { FolderCard } from "./folder-card";
import { FolderTree } from "./folder-tree";
import { NameDialog } from "./name-dialog";

type DialogKind = "folder" | "file";

type ProjectScreenProps = {
  project: Project;
  data: ProjectsData;
};

/** Inside one project: folder tree on the left, folder cards and a files table on the right. */
function ProjectScreen({ project, data }: ProjectScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogKind | null>(null);

  const selectedFolder = data.folders.find((folder) => folder.id === selectedId);
  const folders = childFolders(data.folders, selectedId);
  const files = data.files
    .filter((file) => {
      if (tagFilter) {
        return file.tags.includes(tagFilter);
      }
      return selectedId ? file.folderId === selectedId : true;
    })
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));

  const handleSelectFolder = useCallback((folderId: string) => {
    setSelectedId(folderId);
    setTagFilter(null);
  }, []);

  const handleOpenNewFolder = useCallback(() => {
    setDialog("folder");
  }, []);

  const handleOpenNewFile = useCallback(() => {
    setDialog("file");
  }, []);

  const handleDialogChange = useCallback((open: boolean) => {
    if (!open) {
      setDialog(null);
    }
  }, []);

  const handleCreate = useCallback(
    (name: string) => {
      if (dialog === "folder") {
        addFolder(name, selectedId, project.id);
      } else if (selectedId) {
        addFile(name, selectedId);
      }
    },
    [dialog, project.id, selectedId]
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background md:h-dvh md:flex-row">
      <FolderTree
        data={data}
        projectName={project.name}
        onNewFolder={handleOpenNewFolder}
        onSelectFolder={handleSelectFolder}
        onSelectTag={setTagFilter}
        selectedId={selectedId}
        tagFilter={tagFilter}
      />

      <main className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="truncate font-semibold text-lg">
            {tagFilter ? `#${tagFilter}` : (selectedFolder?.name ?? project.name)}
          </h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button aria-label="Add" size="icon-lg" variant="outline">
                <Icon className="size-5" name="plus" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={handleOpenNewFolder}>
                <Icon className="size-5" name="folder" />
                New folder
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!selectedId}
                onSelect={handleOpenNewFile}
              >
                <Icon className="size-5" name="file" />
                New file
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {tagFilter || folders.length === 0 ? null : (
          <section className="flex flex-col gap-3">
            <h3 className="font-semibold text-base">Folders</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {folders.map((folder) => (
                <FolderCard
                  fileCount={countFiles(data, folder.id)}
                  folder={folder}
                  key={folder.id}
                  onOpen={handleSelectFolder}
                />
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h3 className="font-semibold text-base">Files</h3>
          <FilesTable files={files} />
        </section>
      </main>

      <NameDialog
        onOpenChange={handleDialogChange}
        onSubmit={handleCreate}
        open={dialog !== null}
        placeholder={dialog === "file" ? "File name" : "Folder name"}
        title={dialog === "file" ? "New file" : "New folder"}
      />
    </div>
  );
}

/**
 * Project page, opened from the Projects list. It has no app sidebar: the round close button
 * at the top left leads back to the list. Where projects sit inside chats is not decided yet.
 */
export function ProjectWorkspace() {
  const { id } = useParams<{ id: string }>();
  const data = useProjects();
  const project = data.projects.find((item) => item.id === id);

  if (!project) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <p className="text-muted-foreground">This project does not exist.</p>
        <Button asChild variant="outline">
          <Link href="/projects">Back to projects</Link>
        </Button>
      </div>
    );
  }

  return <ProjectScreen data={scopeToProject(data, project.id)} project={project} />;
}
