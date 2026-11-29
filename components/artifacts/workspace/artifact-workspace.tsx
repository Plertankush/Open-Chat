"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { BackButton } from "@/components/shared/back-button";
import { UnderlineTabs } from "@/components/shared/underline-tabs";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useArtifactWorkspace } from "@/hooks/use-artifact-workspace";
import { fillBlank } from "@/lib/artifacts/blanks";
import { ARTIFACTS_PATH } from "@/lib/artifacts/paths";
import { isTextEditable } from "@/lib/artifacts/preview";
import { getType } from "@/lib/artifacts/types";
import { ArtifactEditor } from "./artifact-editor";
import { ArtifactPreview } from "./artifact-preview";
import { ExportMenu } from "./export-menu";
import { HistoryPanel } from "./history-panel";
import { ReviewPanel } from "./review-panel";
import { SectionsPanel } from "./sections-panel";
import { StylePanel } from "./style-panel";

type TabName = "Preview" | "Edit" | "Style" | "History" | "Review";

type ArtifactWorkspaceViewProps = {
  id: string;
  /** Shown before the title: the back arrow on a page. */
  leading?: ReactNode;
  /** Shown after the title: close and "open as page" in the chat side panel. */
  trailing?: ReactNode;
};

/**
 * One artifact, opened large: preview, edit, style, version history, review and export.
 * The same view fills the Artifacts page and the chat side panel, so both behave the same.
 */
export function ArtifactWorkspaceView({ id, leading, trailing }: ArtifactWorkspaceViewProps) {
  const workspace = useArtifactWorkspace(id);
  const [tab, setTab] = useState<TabName>("Preview");
  const { document, family, isLoading, style, typeId, versions } = workspace;
  const current = versions.at(-1);
  const content = current?.content ?? "";
  const editable = family !== null && isTextEditable(family, content);
  const reviewable = family === "document";

  const tabs = useMemo<TabName[]>(
    () => ["Preview", ...(editable ? (["Edit"] as const) : []), "Style", "History", ...(reviewable ? (["Review"] as const) : [])],
    [editable, reviewable]
  );
  const openTab = tabs.includes(tab) ? tab : "Preview";

  const { save } = workspace;
  const handleSaveText = useCallback((text: string) => save({ content: text, source: "user" }), [save]);
  const handleFillBlank = useCallback((name: string, value: string) => save({ content: fillBlank(content, name, value), source: "user" }), [content, save]);

  const ready = document && family && typeId && current && style;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2">
        {leading}
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate font-semibold text-lg leading-tight">{document?.title ?? "Artifact"}</h1>
          <p className="truncate text-muted-foreground text-xs">{typeId ? (getType(typeId)?.label ?? typeId) : ""}</p>
        </div>
        {ready ? (
          <ExportMenu artifactId={document.id} content={content} family={family} style={style} title={document.title} typeId={typeId} version={current.version} />
        ) : null}
        {trailing}
      </div>

      {ready ? (
        <>
          <UnderlineTabs onChange={setTab} tabs={tabs} value={openTab} />
          <div className="min-h-0 flex-1 overflow-y-auto pb-8">
            {openTab === "Preview" ? <ArtifactPreview content={content} family={family} style={style} title={document.title} typeId={typeId} version={current.version} /> : null}
            {openTab === "Edit" ? <ArtifactEditor content={content} label={`Edit ${document.title}`} onSave={handleSaveText} /> : null}
            {openTab === "Style" ? <StylePanel family={family} onChange={workspace.setStyle} style={style} title={document.title} typeId={typeId} /> : null}
            {openTab === "History" ? <HistoryPanel comparable={editable} onName={workspace.nameVersion} onRestore={workspace.restore} versions={versions} /> : null}
            {openTab === "Review" ? (
              <div className="flex flex-col gap-6">
                <ReviewPanel content={content} onFillBlank={handleFillBlank} typeId={typeId} />
                <SectionsPanel content={content} lockedSections={workspace.lockedSections} onLockedChange={workspace.setLockedSections} />
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          {isLoading ? (
            <Spinner />
          ) : (
            <>
              <p className="font-medium text-sm">This artifact was not found</p>
              <Button asChild variant="outline">
                <Link href={ARTIFACTS_PATH}>Back to Artifacts</Link>
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** The artifact on its own page (`/artifacts/<id>`), opened from the Artifacts list. */
export function ArtifactPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);

  return (
    <div className="flex h-dvh flex-col bg-background">
      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-4 pt-3 md:pt-8">
        <ArtifactWorkspaceView id={id} leading={<BackButton className="-ml-2" fallbackHref={ARTIFACTS_PATH} />} />
      </div>
    </div>
  );
}
