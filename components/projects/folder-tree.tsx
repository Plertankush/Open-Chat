"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PillDock, type PillDockOption } from "@/components/ui/pill-dock";
import { childFolders, countFiles, tagCounts } from "@/lib/projects/tree";
import type { ProjectFolder, ProjectsData } from "@/lib/projects/types";
import { cn } from "@/lib/utils";

type TreeView = "folders" | "tags";

const VIEW_OPTIONS: readonly PillDockOption<TreeView>[] = [
  { label: "Folders", value: "folders" },
  { label: "Tags", value: "tags" },
];

type CountBadgeProps = { count: number };

function CountBadge({ count }: CountBadgeProps) {
  return (
    <span className="well ml-auto rounded-md px-1.5 py-0.5 font-medium text-xs">
      {count}
    </span>
  );
}

/**
 * Tree lines: a child row draws a vertical line on its left (stopping at the elbow for the last child)
 * and a short horizontal elbow into itself. The line sits under the parent's icon (row padding 10px + half an icon).
 */
const CHILD_LINES =
  "relative before:absolute before:top-0 before:-left-4 before:h-full before:w-px before:bg-border last:before:h-[18px] after:absolute after:top-[18px] after:-left-4 after:h-px after:w-3.5 after:bg-border";

type TreeNodeProps = {
  folder: ProjectFolder;
  /** True for rows inside another folder: they get the tree lines. */
  isChild?: boolean;
  data: ProjectsData;
  selectedId: string | null;
  onSelect: (folderId: string) => void;
};

/** One folder row. Its sub-folders show below it, joined by a thin tree line. */
function TreeNode({ folder, isChild = false, data, selectedId, onSelect }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const children = childFolders(data.folders, folder.id);
  const selected = selectedId === folder.id;

  const handleClick = useCallback(() => {
    onSelect(folder.id);
    setExpanded((value) => !value);
  }, [folder.id, onSelect]);

  return (
    <li className={cn(isChild && CHILD_LINES)}>
      <button
        className={cn(
          "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent",
          selected && "bg-accent"
        )}
        onClick={handleClick}
        type="button"
      >
        <Icon
          className="size-5 shrink-0"
          name={expanded && children.length > 0 ? "folderOpen" : "folder"}
        />
        <span className="truncate">{folder.name}</span>
        <CountBadge count={countFiles(data, folder.id)} />
      </button>
      {expanded && children.length > 0 ? (
        <ul className="ml-5 flex flex-col pl-4">
          {children.map((child) => (
            <TreeNode
              data={data}
              folder={child}
              isChild
              key={child.id}
              onSelect={onSelect}
              selectedId={selectedId}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

type TagRowProps = {
  tag: string;
  count: number;
  selected: boolean;
  onSelect: (tag: string | null) => void;
};

function TagRow({ tag, count, selected, onSelect }: TagRowProps) {
  const handleClick = useCallback(() => {
    onSelect(selected ? null : tag);
  }, [onSelect, selected, tag]);

  return (
    <li>
      <button
        className={cn(
          "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent",
          selected && "bg-accent"
        )}
        onClick={handleClick}
        type="button"
      >
        <span className="truncate">#{tag}</span>
        <CountBadge count={count} />
      </button>
    </li>
  );
}

type FolderTreeProps = {
  /** Name of the project, shown as the title. */
  projectName: string;
  data: ProjectsData;
  selectedId: string | null;
  tagFilter: string | null;
  onSelectFolder: (folderId: string) => void;
  onSelectTag: (tag: string | null) => void;
  onNewFolder: () => void;
};

/** Left panel of a project: close button, search, Folders / Tags switch and the folder tree. */
export function FolderTree({
  projectName,
  data,
  selectedId,
  tagFilter,
  onSelectFolder,
  onSelectTag,
  onNewFolder,
}: FolderTreeProps) {
  const [view, setView] = useState<TreeView>("folders");
  const [query, setQuery] = useState("");

  const handleQueryChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(event.target.value);
    },
    []
  );

  const search = query.trim().toLowerCase();
  const matches = search
    ? data.folders.filter((folder) => folder.name.toLowerCase().includes(search))
    : [];

  return (
    <aside className="flex max-h-[50dvh] w-full shrink-0 flex-col gap-3 overflow-y-auto border-b p-4 md:h-dvh md:max-h-none md:w-72 md:border-r md:border-b-0">
      <div className="flex items-center gap-2">
        <Button
          aria-label="Close project"
          asChild
          size="icon-lg"
          variant="outline"
        >
          <Link href="/projects">
            <Icon className="size-5" name="close" />
          </Link>
        </Button>
        <h1 className="flex-1 truncate font-semibold text-base">{projectName}</h1>
        <Button
          aria-label="New folder"
          onClick={onNewFolder}
          size="icon-sm"
          variant="ghost"
        >
          <Icon className="size-5" name="plus" />
        </Button>
      </div>

      <div className="relative">
        <Icon
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-foreground"
          name="search"
        />
        <Input
          className="h-10 pl-10"
          onChange={handleQueryChange}
          placeholder="Search"
          value={query}
        />
      </div>

      <PillDock
        className="w-full [&>button]:flex-1"
        label="View"
        onChange={setView}
        options={VIEW_OPTIONS}
        value={view}
      />

      {view === "folders" ? (
        <ul className="flex flex-col">
          {search
            ? matches.map((folder) => (
                <TreeNode
                  data={data}
                  folder={folder}
                  key={folder.id}
                  onSelect={onSelectFolder}
                  selectedId={selectedId}
                />
              ))
            : childFolders(data.folders, null).map((folder) => (
                <TreeNode
                  data={data}
                  folder={folder}
                  key={folder.id}
                  onSelect={onSelectFolder}
                  selectedId={selectedId}
                />
              ))}
        </ul>
      ) : (
        <ul className="flex flex-col">
          {tagCounts(data.files).map(([tag, count]) => (
            <TagRow
              count={count}
              key={tag}
              onSelect={onSelectTag}
              selected={tagFilter === tag}
              tag={tag}
            />
          ))}
        </ul>
      )}
    </aside>
  );
}
