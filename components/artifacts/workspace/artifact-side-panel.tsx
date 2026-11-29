"use client";

import Link from "next/link";
import { useWindowSize } from "usehooks-ts";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { closeArtifact, useOpenArtifactId } from "@/lib/artifacts/open-store";
import { artifactPath } from "@/lib/artifacts/paths";
import { ArtifactWorkspaceView } from "./artifact-workspace";

/**
 * The artifact opened from a chat: beside the chat on a wide screen, over it on a phone.
 * From the Artifacts list the same artifact opens as its own page instead.
 */
export function ArtifactSidePanel() {
  const id = useOpenArtifactId();
  const { width } = useWindowSize();

  if (id === null) {
    return null;
  }
  const isMobile = width ? width < 768 : false;

  const actions = (
    <>
      <Button aria-label="Open as a page" asChild size="icon-lg" variant="ghost">
        <Link href={artifactPath(id)} onClick={closeArtifact}>
          <Icon className="size-5" name="expand" />
        </Link>
      </Button>
      <Button aria-label="Close" onClick={closeArtifact} size="icon-lg" variant="ghost">
        <Icon className="size-5" name="close" />
      </Button>
    </>
  );

  return (
    <aside
      aria-label="Artifact"
      className={isMobile ? "fixed inset-0 z-50 flex h-dvh flex-col bg-background px-3 pt-3" : "flex h-dvh w-[60%] shrink-0 flex-col border-l border-border/50 bg-background px-4 pt-4"}
      data-testid="artifact-panel"
    >
      <ArtifactWorkspaceView id={id} trailing={actions} />
    </aside>
  );
}
