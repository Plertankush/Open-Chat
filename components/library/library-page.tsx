"use client";

import Image from "next/image";
import {
  type ChangeEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "@/components/icons/icon";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { FilterChips } from "@/components/shared/filter-chips";
import { ItemActionsMenu } from "@/components/shared/item-actions-menu";
import { IconTile, ListCard, SectionList } from "@/components/shared/section-list";
import { SectionAddButton, SectionPage } from "@/components/shared/section-page";
import { SortMenu } from "@/components/shared/sort-menu";
import { Button } from "@/components/ui/button";
import { useLibrary } from "@/hooks/use-library";
import type { LibraryItem } from "@/lib/db/schema";
import { FILE_CATEGORIES, type FileCategory, getFileCategory } from "@/lib/file-category";
import { formatFileSize } from "@/lib/format-file-size";
import { timeAgo } from "@/lib/time-ago";
import { LibraryPreviewDialog } from "./library-preview-dialog";

const FILTERS = ["All", ...FILE_CATEGORIES] as const;
type Filter = (typeof FILTERS)[number];

const SORTS = ["Recently uploaded", "Recently opened", "Name", "File type"] as const;
type Sort = (typeof SORTS)[number];

const SORTERS: Record<Sort, (a: LibraryItem, b: LibraryItem) => number> = {
  "File type": (a, b) =>
    getFileCategory(a.name, a.mimeType).localeCompare(getFileCategory(b.name, b.mimeType)) ||
    a.name.localeCompare(b.name),
  Name: (a, b) => a.name.localeCompare(b.name),
  "Recently opened": (a, b) =>
    new Date(b.openedAt ?? 0).getTime() - new Date(a.openedAt ?? 0).getTime(),
  "Recently uploaded": (a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
};

type ItemRowProps = {
  item: LibraryItem;
  onPreview: (item: LibraryItem) => void;
  onDownload: (item: LibraryItem) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
};

function ItemRow({ item, onPreview, onDownload, onRename, onDelete }: ItemRowProps) {
  const category: FileCategory = getFileCategory(item.name, item.mimeType);

  const handleOpen = useCallback(() => onPreview(item), [item, onPreview]);
  const handleDownload = useCallback(() => onDownload(item), [item, onDownload]);
  const handleRename = useCallback((name: string) => onRename(item.id, name), [item.id, onRename]);
  const handleDelete = useCallback(() => onDelete(item.id), [item.id, onDelete]);

  return (
    <ListCard className="flex items-center">
      <button
        className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left transition-colors hover:bg-accent"
        onClick={handleOpen}
        type="button"
      >
        <IconTile>
          {item.thumbnail ? (
            <Image
              alt=""
              className="size-full object-cover"
              height={44}
              src={item.thumbnail}
              unoptimized
              width={44}
            />
          ) : (
            <Icon className="size-6" name="file" />
          )}
        </IconTile>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-base">{item.name}</span>
          <span className="truncate text-muted-foreground text-sm">
            {category} • {formatFileSize(item.size)} • {timeAgo(item.createdAt)}
          </span>
        </span>
      </button>
      <span className="mr-2">
        <ItemActionsMenu
          deleteNote="is removed from the Library and from this browser's storage. Chats that already used it are not changed."
          name={item.name}
          noun="file"
          onDelete={handleDelete}
          onDownload={handleDownload}
          onOpen={handleOpen}
          onRename={handleRename}
        />
      </span>
    </ListCard>
  );
}

/** Library page: files and photos you uploaded (real files, kept in this browser), with search, type filter, sorting and a + button to upload. */
export function LibraryPage() {
  const { download, isLoading, isUploading, items, markOpened, readFile, remove, rename, upload } =
    useLibrary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("Recently uploaded");
  const [previewed, setPreviewed] = useState<LibraryItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handlePick = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []);
      event.target.value = "";
      if (picked.length > 0) {
        upload(picked);
      }
    },
    [upload]
  );

  const handlePreview = useCallback(
    (item: LibraryItem) => {
      setPreviewed(item);
      markOpened(item.id);
    },
    [markOpened]
  );

  const handleClosePreview = useCallback(() => setPreviewed(null), []);

  const visibleItems = useMemo(() => {
    const text = query.trim().toLowerCase();
    return items
      .filter(
        (item) =>
          (filter === "All" || getFileCategory(item.name, item.mimeType) === filter) &&
          item.name.toLowerCase().includes(text)
      )
      .sort(SORTERS[sort]);
  }, [filter, items, query, sort]);

  return (
    <SectionPage
      action={<SectionAddButton label="Upload files" onClick={handleOpenPicker} />}
      description="Files and photos you want to reuse in your chats."
      search={{ label: "Search the Library", onChange: setQuery, value: query }}
      title="Library"
    >
      <input
        className="hidden"
        multiple
        onChange={handlePick}
        ref={inputRef}
        type="file"
      />

      {isUploading ? (
        <p className="px-1 text-muted-foreground text-sm" role="status">
          Saving files…
        </p>
      ) : null}

      {isLoading ? <ListSkeleton /> : null}

      {items.length > 0 ? (
        <>
          <FilterChips onChange={setFilter} options={FILTERS} value={filter} />
          <SortMenu onChange={setSort} options={SORTS} value={sort} />
          {visibleItems.length > 0 ? (
            <SectionList>
              {visibleItems.map((item) => (
                <ItemRow
                  item={item}
                  key={item.id}
                  onDelete={remove}
                  onDownload={download}
                  onPreview={handlePreview}
                  onRename={rename}
                />
              ))}
            </SectionList>
          ) : (
            <p className="py-12 text-center text-muted-foreground text-sm">
              Nothing matches.
            </p>
          )}
        </>
      ) : null}

      {!isLoading && items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Icon className="size-8" name="books" />
          <p className="font-medium text-sm">Your Library is empty</p>
          <p className="max-w-xs text-muted-foreground text-sm">
            Upload files and photos here so you can find them again.
          </p>
          <Button onClick={handleOpenPicker}>Upload files</Button>
        </div>
      ) : null}

      <p className="px-1 text-muted-foreground text-xs">
        Files are stored in this browser only (up to 25 MB each). Clearing site data or
        using another device removes them. Cloud storage is not connected yet.
      </p>

      <LibraryPreviewDialog
        item={previewed}
        onClose={handleClosePreview}
        onDownload={download}
        readFile={readFile}
      />
    </SectionPage>
  );
}
