"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { ExportMenuItems } from "@/components/shared/export-menu-items";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useChatActions } from "@/hooks/use-chat-actions";
import { deriveArtifactTitle } from "@/lib/chat-export";
import { type ExportFormat, exportContent } from "@/lib/export-content";

type ReplyMenuProps = {
  chatId: string;
  /** The reply as Markdown text. */
  text: string;
  onSaveToArtifacts: () => void;
};

/** The 3-dot menu under an AI reply: Share the chat, Save to Artifacts, export the reply as PDF, Text or Markdown. */
export function ReplyMenu({ chatId, text, onSaveToArtifacts }: ReplyMenuProps) {
  const { share } = useChatActions();

  const handleShare = useCallback(() => {
    share(chatId);
  }, [chatId, share]);

  const handleExport = useCallback(
    (format: ExportFormat) => {
      exportContent(deriveArtifactTitle(text), text, format);
    },
    [text]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="More actions"
          className="size-8 text-foreground"
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48" side="top">
        <DropdownMenuItem onSelect={handleShare}>
          <Icon name="share" />
          <span>Share</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onSaveToArtifacts}>
          <Icon name="artifacts" />
          <span>Save to Artifacts</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <ExportMenuItems onExport={handleExport} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
