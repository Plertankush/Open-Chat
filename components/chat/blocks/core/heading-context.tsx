"use client";

import { createContext, useContext } from "react";

/** A heading of the reply. `level` is the one actually drawn (a skipped level is closed up) and `number` is set when numbering was asked for. */
export type HeadingEntry = { anchor: string; level: number; number?: string; text: string };

const HeadingContext = createContext<readonly HeadingEntry[]>([]);

export const HeadingProvider = HeadingContext.Provider;

/** The heading blocks of the reply being drawn, for the table of contents. */
export function useReplyHeadings(): readonly HeadingEntry[] {
  return useContext(HeadingContext);
}

/** A readable anchor for a heading: lower case words joined with dashes. */
export function anchorFor(text: string): string {
  return `block-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}
