"use client";

import { memo, useMemo } from "react";
import { parseBlock, splitSegments } from "@/lib/chat-blocks/parse";
import { MessageResponse } from "../../ai-elements/message";
import { BlockRenderer, ChildBlockView } from "./block-renderer";
import { anchorFor, type HeadingEntry, HeadingProvider } from "./core/heading-context";
import { ChildViewProvider } from "./core/nesting";

/** Heading blocks of a reply, in order. Skipped levels are closed up (a 4 after a 2 becomes a 3) and numbering is worked out here. */
function collectHeadings(segments: ReturnType<typeof splitSegments>): HeadingEntry[] {
  const counters = [0, 0, 0, 0, 0, 0];
  let previous = 0;
  const entries: HeadingEntry[] = [];

  for (const segment of segments) {
    if (segment.kind !== "block" || segment.blockType !== "heading" || !segment.complete) {
      continue;
    }
    const parsed = parseBlock("heading", segment.raw);
    if (parsed.status !== "ok" || parsed.block.type !== "heading") {
      continue;
    }

    const wanted = parsed.block.level ?? 2;
    const level = previous > 0 && wanted > previous + 1 ? previous + 1 : wanted;
    previous = level;

    let number: string | undefined;
    if (parsed.block.numbered) {
      counters[level - 1] += 1;
      counters.fill(0, level);
      number = counters.slice(0, level).filter((count) => count > 0).join(".");
    }
    entries.push({ anchor: anchorFor(parsed.block.text), level, number, text: parsed.block.text });
  }
  return entries;
}

/**
 * An assistant reply: Markdown with `planwise:<type>` blocks drawn in place.
 * A reply without blocks goes straight to the Markdown renderer, unchanged.
 */
export const RichResponse = memo(({ text }: { text: string }) => {
  const segments = useMemo(() => splitSegments(text), [text]);
  const headings = useMemo(() => collectHeadings(segments), [segments]);

  if (!segments.some((segment) => segment.kind === "block")) {
    return <MessageResponse>{text}</MessageResponse>;
  }

  return (
    <ChildViewProvider value={ChildBlockView}>
      <HeadingProvider value={headings}>
        <div className="flex min-w-0 flex-col gap-3">
          {segments.map((segment) =>
            segment.kind === "block" ? (
              <BlockRenderer key={segment.key} segment={segment} />
            ) : (
              <MessageResponse key={`${segment.text.length}-${segment.text.slice(0, 24)}`}>{segment.text}</MessageResponse>
            )
          )}
        </div>
      </HeadingProvider>
    </ChildViewProvider>
  );
});

RichResponse.displayName = "RichResponse";
