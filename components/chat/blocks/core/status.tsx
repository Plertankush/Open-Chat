import type { Status } from "@/lib/chat-blocks/schemas/base";

export type StateName = Status | "ok" | "degraded" | "down";

/** One tone and one word per state, shared by every block that shows a status. */
export const STATE_TONE = { blocked: "danger", degraded: "warning", doing: "info", done: "success", down: "danger", ok: "success", todo: "neutral" } as const;
export const STATE_WORD = { blocked: "Blocked", degraded: "Degraded", doing: "In progress", done: "Done", down: "Down", ok: "OK", todo: "To do" } as const;

/** A small rounded label with the state in words, so colour is never the only signal. */
export function StatusChip({ state }: { state: StateName }) {
  return (
    <span className="tone-fill tone-text shrink-0 rounded-full px-2 py-0.5 font-semibold text-xs" data-tone={STATE_TONE[state]}>
      {STATE_WORD[state]}
    </span>
  );
}
