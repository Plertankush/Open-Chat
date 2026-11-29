"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { apiFetch } from "@/lib/api/client";
import { designStyle } from "@/lib/artifacts/style-designer";
import { starterContent } from "@/lib/artifacts/templates";
import { getType, LEGACY_KIND_OF_FAMILY } from "@/lib/artifacts/types";
import { generateUUID } from "@/lib/utils";
import { ARTIFACTS_KEY } from "./use-artifacts";

const DOCUMENT_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/document`;

/** Starts a new artifact of a type: its outline, header row or starter file is saved as version 1. Resolves to the new id, or null. */
export function useCreateArtifact() {
  return useCallback(async (typeId: string, title: string): Promise<string | null> => {
    const type = getType(typeId);
    if (!type) {
      return null;
    }
    const id = generateUUID();
    const response = await apiFetch(`${DOCUMENT_URL}?id=${id}`, {
      body: JSON.stringify({ content: starterContent(typeId, title), kind: LEGACY_KIND_OF_FAMILY[type.family], source: "user", style: designStyle({ family: type.family, seed: id, title, typeId }), title, typeId }),
      method: "POST",
    });
    if (!response.ok) {
      toast.error("Could not create the artifact");
      return null;
    }
    await mutate(ARTIFACTS_KEY);
    return id;
  }, []);
}
