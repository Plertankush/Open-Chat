"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { apiFetch, fetcher } from "@/lib/api/client";
import { recordArtifactEdit } from "@/lib/artifacts/pending-notes";
import { type ArtifactVersion, appendVersion, type NewVersion, restoreVersion } from "@/lib/artifacts/version";
import { type ArtifactStyle, normalizeStyle } from "@/lib/artifacts/style";
import { designStyle } from "@/lib/artifacts/style-designer";
import { resolveArtifact } from "@/lib/artifacts/types";
import type { Document } from "@/lib/db/schema";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DOCUMENT_URL = `${BASE_PATH}/api/document`;
/** How long to wait after the last change in the Style panel before saving, so dragging a colour does not save on every step. */
const STYLE_SAVE_DELAY_MS = 500;

/** One stored row as a version. Rows are oldest first, so the position is the version number. */
function toVersion(document: Document, index: number): ArtifactVersion {
  const created = new Date(document.createdAt).toISOString();
  return {
    artifactId: document.id,
    content: document.content ?? "",
    createdAt: created,
    label: document.label ?? undefined,
    prompt: document.prompt ?? undefined,
    source: document.source ?? "ai",
    updatedAt: document.updatedAt ?? created,
    version: index + 1,
  };
}

/**
 * One artifact with its whole history: the versions, and the actions that change it.
 * Saving follows the version rules in lib/artifacts/version.ts (same text adds nothing; typing in one sitting is one version).
 */
export function useArtifactWorkspace(id: string | null) {
  const { data, isLoading, mutate } = useSWR<Document[]>(id ? `${DOCUMENT_URL}?id=${id}` : null, fetcher);

  const versions = useMemo(() => (data ?? []).map(toVersion), [data]);
  const latestDocument = data?.at(-1);
  const resolved = latestDocument ? resolveArtifact(latestDocument) : null;
  const family = resolved?.family ?? null;
  const typeId = resolved?.typeId ?? null;

  const post = useCallback(
    async (body: Record<string, unknown>) => {
      if (!(id && latestDocument)) {
        return false;
      }
      const response = await apiFetch(`${DOCUMENT_URL}?id=${id}`, {
        body: JSON.stringify({ chatId: latestDocument.chatId ?? undefined, kind: latestDocument.kind, title: latestDocument.title, typeId: latestDocument.typeId ?? undefined, ...body }),
        method: "POST",
      });
      await mutate();
      return response.ok;
    },
    [id, latestDocument, mutate]
  );

  const patch = useCallback(
    async (body: Record<string, unknown>) => {
      if (!id) {
        return false;
      }
      const response = await apiFetch(`${DOCUMENT_URL}?id=${id}`, { body: JSON.stringify(body), method: "PATCH" });
      await mutate();
      return response.ok;
    },
    [id, mutate]
  );

  const save = useCallback(
    async (input: NewVersion) => {
      if (!id) {
        return false;
      }
      const last = versions.at(-1);
      if (last && last.content === input.content && input.source !== "restore") {
        return true;
      }
      const { merged } = appendVersion(id, versions, input);
      const saved = await post({ content: input.content, isManualEdit: merged, label: input.label, prompt: input.prompt, source: input.source });
      if (saved && input.source === "user" && last && latestDocument?.chatId) {
        recordArtifactEdit(latestDocument.chatId, id, { after: input.content, before: last.content, title: latestDocument.title });
      }
      return saved;
    },
    [id, latestDocument, post, versions]
  );

  const restore = useCallback(
    async (version: number) => {
      const result = id ? restoreVersion(id, versions, version) : null;
      return result ? post({ content: result.current.content, label: result.current.label, source: "restore" }) : false;
    },
    [id, post, versions]
  );

  const nameVersion = useCallback((version: ArtifactVersion, label: string) => patch({ labelVersion: { createdAt: version.createdAt, label } }), [patch]);

  // The style shown right away while a change waits to be saved.
  const [pendingStyle, setPendingStyle] = useState<ArtifactStyle | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setStyle = useCallback(
    (style: ArtifactStyle) => {
      setPendingStyle(style);
      if (timer.current) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(async () => {
        await patch({ style });
        setPendingStyle((current) => (current === style ? null : current));
      }, STYLE_SAVE_DELAY_MS);
    },
    [patch]
  );
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    []
  );
  // An artifact with no stored look gets one designed from its id, so it keeps the same look until someone changes it.
  const style = useMemo(() => {
    if (pendingStyle) {
      return pendingStyle;
    }
    if (latestDocument?.style) {
      return normalizeStyle(latestDocument.style);
    }
    return latestDocument && family && typeId ? designStyle({ family, seed: latestDocument.id, title: "", typeId }) : null;
  }, [family, latestDocument, pendingStyle, typeId]);
  const setLockedSections = useCallback((lockedSections: string[]) => patch({ lockedSections }), [patch]);

  return {
    document: latestDocument ?? null,
    family,
    isLoading,
    lockedSections: latestDocument?.lockedSections ?? [],
    nameVersion,
    restore,
    save,
    setLockedSections,
    setStyle,
    style,
    typeId,
    versions,
  };
}
