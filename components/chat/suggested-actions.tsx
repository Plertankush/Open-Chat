"use client";

import type { UseChatHelpers } from "@ai-sdk/react";
import { AnimatePresence, motion } from "framer-motion";
import { memo, useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useMode } from "@/hooks/use-mode";
import type { Visibility as VisibilityType } from "@/lib/db/schema";
import {
  type SuggestionCategory,
  getSuggestionCategories,
} from "@/lib/suggestion-categories";
import type { ChatMessage } from "@/lib/types";

type SuggestedActionsProps = {
  chatId: string;
  sendMessage: UseChatHelpers<ChatMessage>["sendMessage"];
  selectedVisibilityType: VisibilityType;
};

const ENTER_TRANSITION = { duration: 0.3, ease: [0.22, 1, 0.36, 1] } as const;

type CategoryCardProps = {
  category: SuggestionCategory;
  index: number;
  onSelect: (category: SuggestionCategory) => void;
};

function CategoryCard({ category, index, onSelect }: CategoryCardProps) {
  const handleClick = useCallback(() => {
    onSelect(category);
  }, [category, onSelect]);

  return (
    <motion.button
      animate={{ opacity: 1, y: 0 }}
      className="raised-card flex min-w-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left sm:flex-col sm:items-start sm:gap-3 sm:p-3.5"
      initial={{ opacity: 0, y: 8 }}
      onClick={handleClick}
      transition={{ ...ENTER_TRANSITION, delay: index * 0.05 }}
      type="button"
    >
      <Icon className="size-5 shrink-0" name={category.icon} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-medium text-sm">{category.label}</span>
        <span className="hidden text-muted-foreground text-xs sm:block">
          {category.description}
        </span>
      </span>
    </motion.button>
  );
}

type PromptRowProps = {
  prompt: string;
  index: number;
  onSelect: (prompt: string) => void;
};

function PromptRow({ prompt, index, onSelect }: PromptRowProps) {
  const handleClick = useCallback(() => {
    onSelect(prompt);
  }, [onSelect, prompt]);

  return (
    <motion.button
      animate={{ opacity: 1, y: 0 }}
      className="raised-card w-full rounded-xl px-4 py-2.5 text-left text-sm text-muted-foreground leading-relaxed transition-colors duration-150 hover:text-foreground"
      initial={{ opacity: 0, y: -8 }}
      onClick={handleClick}
      transition={{ ...ENTER_TRANSITION, delay: index * 0.04 }}
      type="button"
    >
      {prompt}
    </motion.button>
  );
}

function PureSuggestedActions({ chatId, sendMessage }: SuggestedActionsProps) {
  const { mode } = useMode();
  const categories = getSuggestionCategories(mode);
  const [activeCategory, setActiveCategory] =
    useState<SuggestionCategory | null>(null);

  // Cards of the other mode are different: go back to the card list when the mode changes.
  useEffect(() => {
    setActiveCategory(null);
  }, [mode]);

  const handleClose = useCallback(() => {
    setActiveCategory(null);
  }, []);

  const handlePromptSelect = useCallback(
    (prompt: string) => {
      window.history.pushState(
        {},
        "",
        `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/chat/${chatId}`
      );
      sendMessage({
        parts: [{ text: prompt, type: "text" }],
        role: "user",
      });
    },
    [chatId, sendMessage]
  );

  return (
    <div data-testid="suggested-actions">
      <AnimatePresence mode="wait">
        {activeCategory ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="flex w-full flex-col gap-2"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key={activeCategory.label}
          >
            <button
              className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 font-medium text-[12px] text-muted-foreground transition-colors hover:text-foreground"
              onClick={handleClose}
              type="button"
            >
              <Icon className="size-4.5" name="arrowLeft" />
              {activeCategory.label}
            </button>
            {activeCategory.prompts.map((prompt, index) => (
              <PromptRow
                index={index}
                key={prompt}
                onSelect={handlePromptSelect}
                prompt={prompt}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            className="grid w-full grid-cols-3 gap-2"
            exit={{ opacity: 0 }}
            key="categories"
          >
            {categories.map((category, index) => (
              <CategoryCard
                category={category}
                index={index}
                key={category.label}
                onSelect={setActiveCategory}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const SuggestedActions = memo(
  PureSuggestedActions,
  (prevProps, nextProps) => {
    if (prevProps.chatId !== nextProps.chatId) {
      return false;
    }
    if (prevProps.selectedVisibilityType !== nextProps.selectedVisibilityType) {
      return false;
    }

    return true;
  }
);
