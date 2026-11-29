import type { UseChatHelpers } from "@ai-sdk/react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useRef } from "react";
import { useMessages } from "@/hooks/use-messages";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useDataStream } from "./data-stream-provider";
import { PreviewMessage, ThinkingMessage } from "./message";
import { QuoteButton } from "./quote-button";

type MessagesProps = {
  addToolApprovalResponse: UseChatHelpers<ChatMessage>["addToolApprovalResponse"];
  chatId: string;
  status: UseChatHelpers<ChatMessage>["status"];
  messages: ChatMessage[];
  setMessages: UseChatHelpers<ChatMessage>["setMessages"];
  regenerate: UseChatHelpers<ChatMessage>["regenerate"];
  isReadonly: boolean;
  isArtifactVisible: boolean;
  isLoading?: boolean;
  selectedModelId: string;
  onEditMessage?: (message: ChatMessage) => void;
};

function PureMessages({
  addToolApprovalResponse,
  chatId,
  status,
  messages,
  setMessages,
  regenerate,
  isReadonly,
  isArtifactVisible,
  isLoading: _isLoading,
  selectedModelId: _selectedModelId,
  onEditMessage,
}: MessagesProps) {
  const {
    containerRef: messagesContainerRef,
    endRef: messagesEndRef,
    isAtBottom,
    scrollToBottom,
    hasSentMessage,
    reset,
  } = useMessages({
    status,
  });

  useDataStream();

  const prevChatIdRef = useRef(chatId);
  useEffect(() => {
    if (prevChatIdRef.current !== chatId) {
      prevChatIdRef.current = chatId;
      reset();
    }
  }, [chatId, reset]);

  const handleRetry = useCallback(() => {
    regenerate();
  }, [regenerate]);

  const handleScrollToBottom = useCallback(() => {
    scrollToBottom("smooth");
  }, [scrollToBottom]);

  return (
    <div className="relative flex-1 bg-background">
      <div
        className={cn(
          "absolute inset-0 touch-pan-y overflow-y-auto",
          messages.length > 0 ? "bg-background" : "bg-transparent"
        )}
        ref={messagesContainerRef}
        style={isArtifactVisible ? { scrollbarWidth: "none" } : undefined}
      >
        <div className="chat-messages mx-auto flex min-h-full min-w-0 max-w-4xl flex-col gap-5 px-2 pt-20 pb-48 md:gap-7 md:px-4">
          {messages.map((message, index) => {
            return (
              <PreviewMessage
                addToolApprovalResponse={addToolApprovalResponse}
                chatId={chatId}
                isLoading={
                  status === "streaming" && messages.length - 1 === index
                }
                isLast={index === messages.length - 1}
                isReadonly={isReadonly}
                key={message.id}
                message={message}
                onEdit={onEditMessage}
                regenerate={regenerate}
                requiresScrollPadding={
                  hasSentMessage && index === messages.length - 1
                }
                setMessages={setMessages}
              />
            );
          })}

          {status === "error" && messages.length > 0 ? (
            <div
              className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm"
              role="alert"
            >
              <Icon className="size-5 shrink-0" name="warning" />
              <span className="flex-1">Something went wrong with this reply.</span>
              <Button onClick={handleRetry} size="sm" variant="outline">
                <Icon className="size-4" name="refresh" />
                Retry
              </Button>
            </div>
          ) : null}

          {status === "submitted" && messages.at(-1)?.role !== "assistant" && (
            <ThinkingMessage />
          )}

          <div
            className="min-h-[24px] min-w-[24px] shrink-0"
            ref={messagesEndRef}
          />
        </div>
      </div>

      <QuoteButton />

      <button
        aria-label="Scroll to bottom"
        className={`raised absolute bottom-48 left-1/2 z-10 flex size-9 -translate-x-1/2 items-center justify-center rounded-full transition-all duration-200 ${
          isAtBottom
            ? "pointer-events-none scale-90 opacity-0"
            : "pointer-events-auto scale-100 opacity-100"
        }`}
        onClick={handleScrollToBottom}
        type="button"
      >
        <Icon name="arrowDown" className="size-4" />
      </button>
    </div>
  );
}

export const Messages = PureMessages;
