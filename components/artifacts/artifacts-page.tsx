"use client";

import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon, type IconName } from "@/components/icons/icon";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { FilterChips } from "@/components/shared/filter-chips";
import { ItemActionsMenu } from "@/components/shared/item-actions-menu";
import { IconTile, ListCard, SectionList } from "@/components/shared/section-list";
import { SectionAddButton, SectionPage } from "@/components/shared/section-page";
import { SortMenu } from "@/components/shared/sort-menu";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/hooks/use-preferences";
import { useArtifacts } from "@/hooks/use-artifacts";
import { toArtifactFile } from "@/lib/artifact-file";
import type { ArtifactFamily } from "@/lib/artifacts/family";
import { artifactPath, NEW_ARTIFACT_PATH } from "@/lib/artifacts/paths";
import { getType, resolveArtifact } from "@/lib/artifacts/types";
import type { Document } from "@/lib/db/schema";
import { downloadBlob } from "@/lib/download";

const FAMILY_ICONS: Record<ArtifactFamily, IconName> = {
  code: "code",
  diagram: "branch",
  document: "file",
  image: "image",
  package: "blocks",
  sheet: "grid",
  slides: "layers",
  web: "globe",
};

const FILTER_FAMILIES = {
  All: null,
  Code: ["code", "package"],
  Designs: ["image"],
  Diagrams: ["diagram"],
  Documents: ["document"],
  Slides: ["slides"],
  Spreadsheets: ["sheet"],
  Web: ["web"],
} as const satisfies Record<string, readonly ArtifactFamily[] | null>;

type TypeFilter = keyof typeof FILTER_FAMILIES;
const TYPE_FILTERS = Object.keys(FILTER_FAMILIES) as TypeFilter[];

/** The family an artifact opens as and the name of its type, for icons and labels. */
function describe(document: Document): { family: ArtifactFamily; label: string } {
  const { family, typeId } = resolveArtifact(document);
  return { family, label: getType(typeId)?.label ?? "Document" };
}

const SORTS = ["Recently updated", "Name"] as const;
type Sort = (typeof SORTS)[number];

const MAX_RECENT_SHOWN = 6;

type ArtifactCardProps = {
  document: Document;
  /** Title of the chat it was saved from, when that chat still exists. */
  chatTitle: string | undefined;
  onOpen: (document: Document) => void;
  onDownload: (document: Document) => void;
  onCopy: (document: Document) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

function ArtifactCard({ document, chatTitle, onOpen, onDownload, onCopy, onRename, onDelete }: ArtifactCardProps) {
  const { family, label } = describe(document);
  const handleOpen = useCallback(() => onOpen(document), [document, onOpen]);
  const handleDownload = useCallback(() => onDownload(document), [document, onDownload]);
  const handleCopy = useCallback(() => onCopy(document), [document, onCopy]);
  const handleRename = useCallback((title: string) => onRename(document.id, title), [document.id, onRename]);
  const handleDelete = useCallback(() => onDelete(document.id), [document.id, onDelete]);

  return (
    <ListCard className="flex items-center">
      <button
        className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left transition-colors hover:bg-accent"
        onClick={handleOpen}
        type="button"
      >
        <IconTile>
          <Icon className="size-6" name={FAMILY_ICONS[family]} />
        </IconTile>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-base">{document.title}</span>
          <span className="truncate text-muted-foreground text-sm">
            {label} • Updated {format(new Date(document.updatedAt ?? document.createdAt), "d MMM")}
            {chatTitle ? ` • From “${chatTitle}”` : ""}
          </span>
        </span>
      </button>
      <span className="mr-2">
        <ItemActionsMenu
          deleteNote="and all its versions are deleted. The chat it came from is not changed."
          name={document.title}
          noun="artifact"
          onCopy={family === "image" ? undefined : handleCopy}
          onDelete={handleDelete}
          onDownload={handleDownload}
          onOpen={handleOpen}
          onRename={handleRename}
        />
      </span>
    </ListCard>
  );
}

function RecentShelf({ documents, onOpen }: { documents: Document[]; onOpen: (document: Document) => void }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold text-sm">Recently opened</h2>
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
        {documents.map((document) => (
          <RecentCard document={document} key={document.id} onOpen={onOpen} />
        ))}
      </ul>
    </section>
  );
}

function RecentCard({ document, onOpen }: { document: Document; onOpen: (document: Document) => void }) {
  const { family, label } = describe(document);
  const handleOpen = useCallback(() => onOpen(document), [document, onOpen]);

  return (
    <li className="shrink-0">
      <button
        className="raised-card flex h-28 w-36 flex-col justify-between rounded-2xl p-3 text-left transition-colors hover:bg-accent"
        onClick={handleOpen}
        type="button"
      >
        <Icon className="size-6" name={FAMILY_ICONS[family]} />
        <span className="flex flex-col">
          <span className="line-clamp-2 font-medium text-sm">{document.title}</span>
          <span className="text-muted-foreground text-xs">{label}</span>
        </span>
      </button>
    </li>
  );
}

/** Artifacts page: everything saved from your chats (documents, sheets, code, designs), with a recently opened shelf, search, filters, sorting and actions. */
export function ArtifactsPage() {
  const { chatTitles, documents, error, isLoading, refresh, remove, rename } = useArtifacts();
  const { preferences, setPreference } = usePreferences();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>("All");
  const [sort, setSort] = useState<Sort>("Recently updated");
  const router = useRouter();

  const handleOpen = useCallback(
    (document: Document) => {
      router.push(artifactPath(document.id));
      setPreference("recentArtifacts", [
        document.id,
        ...preferences.recentArtifacts.filter((id) => id !== document.id),
      ].slice(0, MAX_RECENT_SHOWN));
    },
    [preferences.recentArtifacts, router, setPreference]
  );
  const handleRetry = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleDownload = useCallback((document: Document) => {
    const { blob, filename } = toArtifactFile(document);
    downloadBlob(filename, blob);
  }, []);

  const handleCopy = useCallback(async (document: Document) => {
    try {
      await navigator.clipboard.writeText(document.content ?? "");
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy. Your browser blocked clipboard access.");
    }
  }, []);

  const visibleDocuments = useMemo(() => {
    const text = query.trim().toLowerCase();
    const families: readonly ArtifactFamily[] | null = FILTER_FAMILIES[type];
    return documents
      .filter((document) => (!families || families.includes(describe(document).family)) && (!text || document.title.toLowerCase().includes(text)))
      .sort((a, b) =>
        sort === "Name"
          ? a.title.localeCompare(b.title)
          : new Date(b.updatedAt ?? b.createdAt).getTime() - new Date(a.updatedAt ?? a.createdAt).getTime()
      );
  }, [documents, query, sort, type]);

  const recentDocuments = useMemo(
    () =>
      preferences.recentArtifacts
        .map((id) => documents.find((document) => document.id === id))
        .filter((document): document is Document => document !== undefined),
    [documents, preferences.recentArtifacts]
  );

  return (
    <SectionPage
      action={<SectionAddButton href={NEW_ARTIFACT_PATH} label="New artifact" />}
      description="Documents, decks, sheets, diagrams and code. Make them here or save them from a chat."
      search={{ label: "Search artifacts", onChange: setQuery, value: query }}
      title="Artifacts"
    >
      {isLoading && !error ? <ListSkeleton /> : null}

      {error ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="font-medium text-sm">Could not load your artifacts</p>
          <Button onClick={handleRetry} variant="outline">
            Try again
          </Button>
        </div>
      ) : null}

      {!(error || isLoading) && documents.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Icon className="size-8" name="artifacts" />
          <p className="font-medium text-sm">No artifacts yet</p>
          <p className="max-w-xs text-muted-foreground text-sm">
            Start one from a type here, or save a reply with the Save to Artifacts button under it.
          </p>
          <div className="flex gap-2">
            <Button asChild>
              <Link href={NEW_ARTIFACT_PATH}>New artifact</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Start a chat</Link>
            </Button>
          </div>
        </div>
      ) : null}

      {documents.length > 0 ? (
        <>
          {recentDocuments.length > 0 ? <RecentShelf documents={recentDocuments} onOpen={handleOpen} /> : null}
          <FilterChips onChange={setType} options={TYPE_FILTERS} value={type} />
          <SortMenu onChange={setSort} options={SORTS} value={sort} />
          {visibleDocuments.length > 0 ? (
            <SectionList>
              {visibleDocuments.map((document) => (
                <ArtifactCard
                  chatTitle={document.chatId ? chatTitles.get(document.chatId) : undefined}
                  document={document}
                  key={document.id}
                  onCopy={handleCopy}
                  onDelete={remove}
                  onDownload={handleDownload}
                  onOpen={handleOpen}
                  onRename={rename}
                />
              ))}
            </SectionList>
          ) : (
            <p className="py-12 text-center text-muted-foreground text-sm">No artifact matches.</p>
          )}
        </>
      ) : null}

    </SectionPage>
  );
}
