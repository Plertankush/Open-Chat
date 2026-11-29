"use client";

import { useState } from "react";
import { useRegionalFormat } from "@/hooks/use-regional-format";

/** Time a message was sent, small and grey under it. A message that was just sent has no saved time yet, so it uses now. */
export function MessageTime({ createdAt }: { createdAt: string | undefined }) {
  const [openedAt] = useState(() => new Date());
  const format = useRegionalFormat();
  const date = createdAt ? new Date(createdAt) : openedAt;

  return <span className="text-muted-foreground text-xs">{format.time(date)}</span>;
}
