"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { SettingsAction } from "@/components/settings/ui/settings-action";
import { SettingsConfirmDialog } from "@/components/settings/ui/settings-confirm-dialog";
import { SettingsPageIntro } from "@/components/settings/ui/settings-page-intro";
import { SettingsSection } from "@/components/settings/ui/settings-section";
import { apiFetch } from "@/lib/api/client";
import { buildDataExport, type ExportScope, eraseDeviceData } from "@/lib/device-data";
import { downloadBlob } from "@/lib/download";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ERASE_WORD = "DELETE";

type PendingAction = "chats" | "everything" | null;

/**
 * History & Data: save a copy of what is stored in this browser, and delete it again.
 * Nothing leaves the device, so these are the only data controls there are.
 */
export function DataSection() {
  const { mutate } = useSWRConfig();
  const [pending, setPending] = useState<PendingAction>(null);

  const handleExport = useCallback((scope: ExportScope) => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(`planwise-${scope}-${stamp}.json`, buildDataExport(scope));
    toast.success("Export saved to your device");
  }, []);

  const handleExportConversations = useCallback(() => handleExport("conversations"), [handleExport]);
  const handleExportEverything = useCallback(() => handleExport("everything"), [handleExport]);
  const handleAskChats = useCallback(() => setPending("chats"), []);
  const handleAskEverything = useCallback(() => setPending("everything"), []);

  const handleDialogChange = useCallback((open: boolean) => {
    if (!open) {
      setPending(null);
    }
  }, []);

  const handleDeleteChats = useCallback(async () => {
    setPending(null);
    const response = await apiFetch(`${BASE_PATH}/api/history`, { method: "DELETE" });

    if (!response.ok) {
      toast.error("Could not delete your chats");
      return;
    }
    await mutate((key) => typeof key === "string" && key.includes("/api/"));
    toast.success("All chats deleted");
  }, [mutate]);

  const handleEraseEverything = useCallback(async () => {
    setPending(null);
    try {
      await eraseDeviceData();
    } catch {
      toast.error("Could not delete everything. Try clearing site data in your browser.");
      return;
    }
    window.location.replace(`${BASE_PATH}/`);
  }, []);

  return (
    <>
      <SettingsPageIntro>Everything is stored in this browser. Save a copy or delete it here.</SettingsPageIntro>

      <SettingsSection title="Export">
        <SettingsAction
          description="Your chats and their messages, as a JSON file."
          label="Export"
          onClick={handleExportConversations}
          title="Export conversations"
        />
        <SettingsAction
          description="Chats, artifacts, clusters, memories, settings and the list of Library files. File contents are not included."
          label="Export"
          onClick={handleExportEverything}
          title="Export all data"
        />
      </SettingsSection>

      <SettingsSection description="These cannot be undone." title="Danger zone">
        <SettingsAction
          description="Removes every chat, including archived ones. Artifacts, files and memories stay."
          destructive
          label="Delete chats"
          onClick={handleAskChats}
          title="Delete all chats"
        />
        <SettingsAction
          description="Removes chats, artifacts, clusters, files, memories and settings from this browser."
          destructive
          label="Delete everything"
          onClick={handleAskEverything}
          title="Delete everything on this device"
        />
      </SettingsSection>

      <SettingsConfirmDialog
        confirmLabel="Delete all chats"
        description="Every chat saved in this browser, archived ones too, will be removed. Artifacts, files and memories stay."
        onConfirm={handleDeleteChats}
        onOpenChange={handleDialogChange}
        open={pending === "chats"}
        title="Delete all chats?"
      />
      <SettingsConfirmDialog
        confirmLabel="Delete everything"
        description="All chats, artifacts, clusters, uploaded files, memories and settings saved in this browser will be removed, and you will start fresh."
        onConfirm={handleEraseEverything}
        onOpenChange={handleDialogChange}
        open={pending === "everything"}
        requiredText={ERASE_WORD}
        title="Delete everything on this device?"
      />
    </>
  );
}
