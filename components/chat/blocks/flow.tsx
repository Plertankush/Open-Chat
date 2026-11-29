import { Icon } from "@/components/icons/icon";
import { Meter } from "@/components/ui/meter";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { LabeledList, Pill } from "./core/labeled-list";
import { Rich } from "./core/rich";

const FROM = { artifact: "Artifact", ask: "Ask", plan: "Create" } as const;

export function HandoffSummaryBlock({ block }: { block: BlockOf<"handoff-summary"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title ?? `Handing off from ${FROM[block.from]}`}>
      <ul className="flex flex-col gap-1.5 text-sm">
        {block.contents.map((item) => (
          <li className="flex items-center gap-2" key={item.label}>
            <Icon name={item.included ? "checkCircle" : "circle"} size={16} />
            <span className={item.included ? undefined : "text-muted-foreground"}>
              {item.label}
              {item.count === undefined ? "" : ` (${item.count})`}
            </span>
            <span className="sr-only">{item.included ? "included" : "not included"}</span>
          </li>
        ))}
      </ul>
      {block.notes ? (
        <p className="text-sm leading-[1.55]">
          <Rich text={block.notes} />
        </p>
      ) : null}
    </BlockFrame>
  );
}

const SECTION_STEP = { approved: 3, draft: 1, empty: 0, reviewed: 2 } as const;
const SECTION_WORD = { approved: "Approved", draft: "Draft", empty: "Empty", reviewed: "Reviewed" } as const;

export function PlanProgressBlock({ block }: { block: BlockOf<"plan-progress"> }) {
  const reached = block.sections.reduce((total, section) => total + SECTION_STEP[section.status], 0);
  const possible = block.sections.length * 3;

  return (
    <BlockFrame caption={block.caption} card title={block.title ?? "Plan progress"}>
      <Meter label="Plan progress" max={possible} value={reached} />
      <ul className="flex flex-col gap-1.5 text-sm">
        {block.sections.map((section) => (
          <li className="flex items-center justify-between gap-3" key={section.name}>
            {section.name}
            <Pill>{SECTION_WORD[section.status]}</Pill>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

const TARGET = { codex: "Codex", "claude-code": "Claude Code", cursor: "Cursor", other: "Any coding agent" } as const;

export function PromptBlockView({ block }: { block: BlockOf<"prompt-block"> }) {
  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="font-semibold text-sm">{block.title}</h4>
          <p className="text-muted-foreground text-xs">For {TARGET[block.target]}</p>
        </div>
        <CopyButton label="Copy prompt" text={block.prompt} />
      </div>
      {block.context?.length ? <LabeledList items={block.context} label="Attach first" /> : null}
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-muted p-3 font-mono text-xs leading-[1.6]">{block.prompt}</pre>
    </BlockFrame>
  );
}

export function ConfidenceNoteBlock({ block }: { block: BlockOf<"confidence-note"> }) {
  const columns = [
    { items: block.known, label: "Known" },
    { items: block.assumed, label: "Assumed" },
    { items: block.unknown, label: "Not known" },
  ];
  return (
    <BlockFrame caption={block.caption} title={block.title ?? "How sure am I"}>
      <div className="grid gap-2 sm:grid-cols-3">
        {columns.map((column) => (
          <div className="rounded-xl border border-border p-3" key={column.label}>
            <LabeledList items={column.items} label={column.label} rich />
            {column.items.length === 0 ? <p className="text-muted-foreground text-xs">{column.label}: nothing listed</p> : null}
          </div>
        ))}
      </div>
    </BlockFrame>
  );
}

/** Maps are shown as a table of places with an OpenStreetMap link; no map tiles are loaded. */
export function MapBlockView({ block }: { block: BlockOf<"map"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="divide-y divide-border rounded-xl border border-border text-sm">
        {block.markers.map((marker) => (
          <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-2" key={`${marker.label}-${marker.lat}-${marker.lng}`}>
            <span className="font-medium">{marker.label}</span>
            <a
              className="inline-flex items-center gap-1 text-muted-foreground underline underline-offset-2 hover:text-brand"
              href={`https://www.openstreetmap.org/?mlat=${marker.lat}&mlon=${marker.lng}#map=14/${marker.lat}/${marker.lng}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              {marker.lat.toFixed(4)}, {marker.lng.toFixed(4)}
              <Icon name="arrowUpRight" size={12} />
            </a>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}
