import { memo, useCallback } from "react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { useCopyToClipboard } from "usehooks-ts";
import type { ChatMessage } from "@/lib/types";
import {
  MessageAction as Action,
  MessageActions as Actions,
} from "../ai-elements/message";
import { Icon } from "@/components/icons/icon";
import { ReplyMenu } from "./reply-menu";
import { useChatActions } from "@/hooks/use-chat-actions";
import { apiFetch } from "@/lib/api/client";
import { openArtifact } from "@/lib/artifacts/open-store";
import { designStyle } from "@/lib/artifacts/style-designer";
import { deriveArtifactTitle } from "@/lib/chat-export";
import { generateUUID } from "@/lib/utils";

export function PureMessageActions({
  chatId,
  message,
  isLoading,
  onEdit,
  onRegenerate,
}: {
  chatId: string;
  message: ChatMessage;
  isLoading: boolean;
  onEdit?: () => void;
  isLast?: boolean;
  onRegenerate?: () => void;
}) {
  const { mutate } = useSWRConfig();
  const [_, copyToClipboard] = useCopyToClipboard();
  const { branch } = useChatActions();

  const textFromParts = message.parts
    ?.filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();

  const handleCopy = useCallback(async () => {
    if (!textFromParts) {
      toast.error("There's no text to copy!");
      return;
    }

    await copyToClipboard(textFromParts);
    toast.success("Copied to clipboard!");
  }, [copyToClipboard, textFromParts]);

  const handleSaveToArtifacts = useCallback(async () => {
    if (!textFromParts) {
      toast.error("There's no text to save!");
      return;
    }

    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const id = generateUUID();
    const artifactTitle = deriveArtifactTitle(textFromParts);
    const response = await apiFetch(`${base}/api/document?id=${id}`, {
      body: JSON.stringify({
        chatId,
        content: textFromParts,
        kind: "text",
        prompt: "Saved from a chat reply",
        source: "ai",
        style: designStyle({ family: "document", seed: id, title: artifactTitle, typeId: "md" }),
        title: artifactTitle,
        typeId: "md",
      }),
      method: "POST",
    });

    if (!response.ok) {
      toast.error("Could not save this reply to Artifacts");
      return;
    }

    await mutate(`${base}/api/documents`);
    toast.success("Saved to Artifacts", { action: { label: "Open", onClick: () => openArtifact(id) } });
  }, [chatId, mutate, textFromParts]);

  const handleBranch = useCallback(() => {
    branch(chatId, message.id);
  }, [branch, chatId, message.id]);

  if (isLoading) {
    return null;
  }

  if (message.role === "user") {
    return (
      <Actions className="-mr-0.5 justify-end opacity-0 transition-opacity duration-150 group-hover/message:opacity-100 [@media(hover:none)]:opacity-100">
        <div className="flex items-center gap-0.5">
          {onEdit ? (
            <Action
              className="size-8 text-foreground"
              data-testid="message-edit-button"
              onClick={onEdit}
              tooltip="Edit"
            >
              <Icon name="pencil" />
            </Action>
          ) : null}
          <Action
            className="size-8 text-foreground"
            onClick={handleCopy}
            tooltip="Copy"
          >
            <Icon name="copy" />
          </Action>
        </div>
      </Actions>
    );
  }

  return (
    <Actions className="-ml-0.5 opacity-0 transition-opacity duration-150 group-hover/message:opacity-100 [@media(hover:none)]:opacity-100">
      <Action
        className="text-foreground"
        onClick={handleCopy}
        tooltip="Copy"
      >
        <Icon name="copy" />
      </Action>

      {onRegenerate ? (
        <Action
          className="text-foreground"
          data-testid="message-regenerate"
          onClick={onRegenerate}
          tooltip="Regenerate"
        >
          <Icon name="refresh" />
        </Action>
      ) : null}

      <Action
        className="text-foreground"
        data-testid="message-branch"
        onClick={handleBranch}
        tooltip="Branch in new chat"
      >
        <Icon name="branch" />
      </Action>

      <ReplyMenu
        chatId={chatId}
        onSaveToArtifacts={handleSaveToArtifacts}
        text={textFromParts ?? ""}
      />
    </Actions>
  );
}

export const MessageActions = memo(
  PureMessageActions,
  (prevProps, nextProps) =>
    prevProps.isLoading === nextProps.isLoading &&
    prevProps.isLast === nextProps.isLast
);
