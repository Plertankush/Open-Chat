"use client";

import { PageSkeleton } from "@/components/shared/page-skeleton";
import { usePendingPath } from "@/lib/pending-navigation";

/** Pages that open inside the chat layout need no cover: switching between chats is instant. */
const isChatPath = (path: string) => path === "/" || path.startsWith("/chat/");

/**
 * Covers the page that is still on screen the moment a sidebar link is pressed, until the new page is there.
 * Without it, the home chat stays visible for a few seconds while the next page loads.
 */
export function PendingPageCover() {
  const pendingPath = usePendingPath();

  if (!pendingPath || isChatPath(pendingPath)) {
    return null;
  }

  return (
    <div aria-busy="true" className="absolute inset-0 z-30 overflow-hidden bg-background">
      <PageSkeleton />
    </div>
  );
}
