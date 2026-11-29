"use client";

import { useMemo } from "react";
import { useOptionalActiveChat } from "@/hooks/use-active-chat";

/**
 * Sends the person's answer from an interactive block as a normal chat message.
 * Null when there is no chat to answer in (read-only or outside a chat), so the block shows itself disabled.
 */
export function useBlockSend(): ((text: string) => void) | null {
  const chat = useOptionalActiveChat();
  const sendMessage = chat?.sendMessage;
  const isReadonly = chat?.isReadonly ?? true;

  return useMemo(() => {
    if (!sendMessage || isReadonly) {
      return null;
    }
    return (text: string) => {
      sendMessage({ parts: [{ text, type: "text" }], role: "user" });
    };
  }, [isReadonly, sendMessage]);
}
