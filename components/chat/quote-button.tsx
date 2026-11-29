"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { usePreferences } from "@/hooks/use-preferences";
import { requestQuote } from "@/lib/quote";

type QuoteState = {
  text: string;
  top: number;
  left: number;
};

const MAX_QUOTE_LENGTH = 2000;

/** Read the current selection if it sits inside an assistant reply. */
function readAssistantSelection(): QuoteState | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }

  const text = selection.toString().trim();
  if (!text) {
    return null;
  }

  const node = selection.anchorNode;
  const element = node instanceof Element ? node : node?.parentElement;
  if (!element?.closest('[data-role="assistant"]')) {
    return null;
  }

  const rect = selection.getRangeAt(0).getBoundingClientRect();
  return {
    left: rect.left + rect.width / 2,
    text: text.slice(0, MAX_QUOTE_LENGTH),
    top: rect.top,
  };
}

/** Floating "Quote" button that shows above selected text in a reply (like Zola). */
export function QuoteButton() {
  const { preferences } = usePreferences();
  const [quote, setQuote] = useState<QuoteState | null>(null);
  const enabled = preferences.quoteOnSelect;

  useEffect(() => {
    if (!enabled) {
      setQuote(null);
      return;
    }

    const update = () => {
      setQuote(readAssistantSelection());
    };

    document.addEventListener("selectionchange", update);
    window.addEventListener("scroll", update, true);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [enabled]);

  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    // Keep the text selected while the button is pressed.
    event.preventDefault();
  }, []);

  const handleClick = useCallback(() => {
    if (!quote) {
      return;
    }
    requestQuote(quote.text);
    window.getSelection()?.removeAllRanges();
    setQuote(null);
  }, [quote]);

  if (!enabled || !quote) {
    return null;
  }

  return (
    <button
      className="raised fixed z-50 inline-flex h-8 -translate-x-1/2 -translate-y-[calc(100%+8px)] items-center gap-1.5 rounded-full px-3 font-semibold text-xs"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      style={{ left: quote.left, top: quote.top }}
      type="button"
    >
      <Icon className="size-4.5" name="chat" />
      Quote
    </button>
  );
}
