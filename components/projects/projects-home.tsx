"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProjects } from "@/hooks/use-projects";
import { addProject } from "@/lib/projects/store";
import { projectTotals } from "@/lib/projects/tree";
import type { Project, ProjectsData } from "@/lib/projects/types";
import { BackButton } from "@/components/shared/back-button";
import { NameDialog } from "./name-dialog";

type ProjectRowProps = {
  project: Project;
  data: ProjectsData;
};

function ProjectRow({ project, data }: ProjectRowProps) {
  const { folders, files } = projectTotals(data, project.id);

  return (
    <Link
      className="raised-card flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-accent/60"
      href={`/projects/${project.id}`}
    >
      <Icon className="size-5 shrink-0" name="folder" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium text-sm">{project.name}</span>
        <span className="text-muted-foreground text-xs">
          {folders} {folders === 1 ? "folder" : "folders"} · {files}{" "}
          {files === 1 ? "file" : "files"}
        </span>
      </span>
      <Icon className="size-4 shrink-0 text-foreground" name="chevronRight" />
    </Link>
  );
}

/** Projects section: a search box, a plus button and the list of projects. Opening one leaves the sidebar. */
export function ProjectsHome() {
  const data = useProjects();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const handleQueryChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(event.target.value);
    },
    []
  );

  const handleOpenCreate = useCallback(() => {
    setCreating(true);
  }, []);

  const search = query.trim().toLowerCase();
  const projects = data.projects.filter((project) =>
    project.name.toLowerCase().includes(search)
  );

  return (
    <div className="flex h-dvh flex-col overflow-y-auto bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-4 pb-16 md:pt-10">
        <div className="flex items-center gap-3">
          <BackButton className="md:hidden" variant="outline" />
          <h1 className="font-semibold text-2xl tracking-tight">Projects</h1>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Icon
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-foreground"
              name="search"
            />
            <Input
              className="h-11 pl-10"
              onChange={handleQueryChange}
              placeholder="Search projects"
              value={query}
            />
          </div>
          <Button
            aria-label="New project"
            className="shrink-0"
            onClick={handleOpenCreate}
            size="icon-lg"
          >
            <Icon className="size-5" name="plus" />
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {projects.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground text-sm">
              {search ? "No project matches your search." : "No projects yet."}
            </p>
          ) : (
            projects.map((project) => (
              <ProjectRow data={data} key={project.id} project={project} />
            ))
          )}
        </div>
      </div>

      <NameDialog
        onOpenChange={setCreating}
        onSubmit={addProject}
        open={creating}
        placeholder="Project name"
        title="New project"
      />
    </div>
  );
}
