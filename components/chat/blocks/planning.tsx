"use client";

import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useRegionalFormat } from "@/hooks/use-regional-format";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { Rich } from "./core/rich";
import { StatusChip } from "./core/status";
import { useBlockSend } from "./core/use-block-send";

export function TimelineBlock({ block }: { block: BlockOf<"timeline"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ol className="flex flex-col">
        {block.events.map((event, index) => (
          <li className={cn("relative flex gap-3 pb-4 last:pb-0", event.status === "done" && "opacity-70")} key={`${event.date}-${event.title}`}>
            {index < block.events.length - 1 ? <span aria-hidden="true" className="absolute top-4 bottom-0 left-[5px] w-px bg-border" /> : null}
            <span aria-hidden="true" className={cn("mt-1.5 size-3 shrink-0 rounded-full border-2 border-foreground", event.status === "done" ? "bg-foreground" : "bg-background")} />
            <div className="min-w-0">
              <p className="text-muted-foreground text-xs">{event.date}</p>
              <p className="font-semibold">
                {event.title} {event.status ? <StatusChip state={event.status} /> : null}
              </p>
              {event.detail ? (
                <p className="text-muted-foreground text-sm">
                  <Rich text={event.detail} />
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}

export function RoadmapBlock({ block }: { block: BlockOf<"roadmap"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {block.phases.map((phase) => (
          <section className="raised-card flex w-64 shrink-0 flex-col gap-2 rounded-xl p-3.5" key={phase.name}>
            <div>
              <h4 className="font-semibold">{phase.name}</h4>
              {phase.period ? <p className="text-muted-foreground text-xs">{phase.period}</p> : null}
            </div>
            {phase.goals.length > 0 ? (
              <ul className="list-disc pl-4 text-muted-foreground text-xs">
                {phase.goals.map((goal) => (
                  <li key={goal}>{goal}</li>
                ))}
              </ul>
            ) : null}
            <ul className="flex flex-col gap-1.5">
              {phase.items.map((item) => (
                <li className="flex items-start justify-between gap-2 text-sm" key={item.title}>
                  {item.title}
                  <StatusChip state={item.status} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

export function ChecklistBlock({ block }: { block: BlockOf<"checklist"> }) {
  const send = useBlockSend();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => new Set(block.items.filter((item) => item.done).map((item) => item.text)));

  const handleToggle = useCallback((text: string) => {
    setTicked((current) => {
      const next = new Set(current);
      if (!next.delete(text)) {
        next.add(text);
      }
      return next;
    });
  }, []);

  const handleSend = useCallback(() => {
    send?.(`Checklist${block.title ? ` "${block.title}"` : ""}:\n${block.items.map((item) => `- [${ticked.has(item.text) ? "x" : " "}] ${item.text}`).join("\n")}`);
  }, [block.items, block.title, send, ticked]);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="flex flex-col gap-1">
        {block.items.map((item) => (
          <li key={item.text}>
            <button aria-pressed={ticked.has(item.text)} className="flex w-full items-start gap-2.5 rounded-lg px-1 py-1 text-left hover:bg-muted/50" onClick={() => handleToggle(item.text)} type="button">
              <Icon className="mt-0.5 shrink-0" name={ticked.has(item.text) ? "checkCircle" : "circle"} size={18} />
              <span className={cn("leading-[1.6]", ticked.has(item.text) && "text-muted-foreground line-through")}>
                <Rich text={item.text} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between text-muted-foreground text-xs">
        <span>
          {ticked.size} of {block.items.length} done
        </span>
        {send ? (
          <Button onClick={handleSend} size="xs" variant="outline">
            Send progress
          </Button>
        ) : null}
      </div>
    </BlockFrame>
  );
}

type TaskData = BlockOf<"task-list">["tasks"][number];

const PRIORITY_RANK = { P0: 0, P1: 1, P2: 2 } as const;
const STATUS_RANK = { blocked: 0, doing: 1, done: 3, todo: 2 } as const;

function TaskRow({ task, formatDate }: { task: TaskData; formatDate: (value: string) => string }) {
  return (
    <li className="flex items-center gap-3 border-border border-t px-3 py-2 text-sm first:border-t-0">
      <span className="min-w-0 flex-1">
        {task.id ? <span className="mr-2 font-mono text-muted-foreground text-xs">{task.id}</span> : null}
        {task.title}
        {task.owner || task.due ? <span className="block text-muted-foreground text-xs">{[task.owner, task.due ? formatDate(task.due) : null].filter(Boolean).join(" · ")}</span> : null}
      </span>
      {task.priority ? <span className="font-semibold text-xs">{task.priority}</span> : null}
      <StatusChip state={task.status} />
    </li>
  );
}

/** Dates that parse are written in the person's date format; anything else (Q3, next week) is shown as written. */
function useDateFormatter() {
  const format = useRegionalFormat();
  return useCallback((value: string) => (Number.isNaN(Date.parse(value)) ? value : format.date(new Date(value))), [format]);
}

export function TaskListBlock({ block }: { block: BlockOf<"task-list"> }) {
  const [sortBy, setSortBy] = useState<"order" | "status" | "priority">("order");
  const formatDate = useDateFormatter();

  const tasks = useMemo(() => {
    if (sortBy === "status") {
      return [...block.tasks].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
    }
    if (sortBy === "priority") {
      return [...block.tasks].sort((a, b) => PRIORITY_RANK[a.priority ?? "P2"] - PRIORITY_RANK[b.priority ?? "P2"]);
    }
    return block.tasks;
  }, [block.tasks, sortBy]);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex gap-1 text-xs">
        {(["order", "status", "priority"] as const).map((key) => (
          <Button aria-pressed={sortBy === key} key={key} onClick={() => setSortBy(key)} size="xs" variant={sortBy === key ? "secondary" : "ghost"}>
            {key === "order" ? "As written" : `By ${key}`}
          </Button>
        ))}
      </div>
      <ul className="rounded-xl border border-border">
        {tasks.map((task) => (
          <TaskRow formatDate={formatDate} key={`${task.id ?? ""}-${task.title}`} task={task} />
        ))}
      </ul>
    </BlockFrame>
  );
}

export function KanbanBoardBlock({ block }: { block: BlockOf<"kanban-board"> }) {
  const formatDate = useDateFormatter();
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {block.columns.map((column) => (
          <section className="flex w-64 shrink-0 flex-col gap-2 rounded-xl bg-muted/50 p-2.5" key={column.name}>
            <h4 className="px-1 font-semibold text-sm">
              {column.name} <span className="font-normal text-muted-foreground">{column.tasks.length}</span>
            </h4>
            <ul className="flex flex-col gap-2">
              {column.tasks.map((task) => (
                <li className="raised-card rounded-lg p-2.5 text-sm" key={`${task.id ?? ""}-${task.title}`}>
                  <p>{task.title}</p>
                  {task.owner || task.due ? <p className="mt-1 text-muted-foreground text-xs">{[task.owner, task.due ? formatDate(task.due) : null].filter(Boolean).join(" · ")}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

export function StepTrackerBlock({ block }: { block: BlockOf<"step-tracker"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ol className="flex gap-1 overflow-x-auto">
        {block.steps.map((step, index) => (
          <li aria-current={block.current === index ? "step" : undefined} className={cn("flex min-w-24 flex-1 flex-col gap-1.5 rounded-lg p-2 text-xs", block.current === index && "bg-muted")} key={step.label}>
            <span className={cn("flex size-6 items-center justify-center rounded-full font-semibold", step.status === "done" ? "bg-foreground text-background" : "bg-muted")}>{step.status === "done" ? <Icon name="check" size={14} /> : index + 1}</span>
            <span className="font-medium">{step.label}</span>
            <StatusChip state={step.status} />
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}

const DAY = 86_400_000;

export function GanttBlock({ block }: { block: BlockOf<"gantt"> }) {
  const format = useRegionalFormat();
  const items = block.items.map((item) => ({ ...item, endMs: Date.parse(item.end), startMs: Date.parse(item.start) }));

  if (items.some((item) => Number.isNaN(item.startMs) || Number.isNaN(item.endMs) || item.endMs < item.startMs)) {
    return <p className="rounded-xl border border-border border-dashed p-3 text-muted-foreground text-sm">The schedule has a date that cannot be read, so it is not drawn.</p>;
  }

  const first = Math.min(...items.map((item) => item.startMs));
  const last = Math.max(...items.map((item) => item.endMs)) + DAY;
  const span = last - first || DAY;
  const percent = (ms: number) => ((ms - first) / span) * 100;
  const today = Date.now();

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto">
        <div className="min-w-[32rem]">
          <div className="mb-1 flex justify-between pl-40 text-muted-foreground text-xs">
            <span>{format.date(new Date(first))}</span>
            <span>{format.date(new Date(last - DAY))}</span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {items.map((item) => (
              <li className="flex items-center gap-2" key={item.id}>
                <span className="w-38 shrink-0 truncate text-sm" title={item.label}>
                  {item.label}
                </span>
                <div className="relative h-6 flex-1 rounded bg-muted/50">
                  <div
                    className={cn("absolute top-0 flex h-6 items-center overflow-hidden rounded px-1.5 text-xs", item.status === "done" ? "bg-foreground text-background" : "bg-brand text-brand-foreground")}
                    style={{ left: `${percent(item.startMs)}%`, width: `${Math.max(percent(item.endMs + DAY) - percent(item.startMs), 1.5)}%` }}
                    title={`${format.date(new Date(item.startMs))} to ${format.date(new Date(item.endMs))}${item.dependsOn?.length ? `, after ${item.dependsOn.join(", ")}` : ""}`}
                  >
                    {item.status ? <span className="sr-only">{item.status}</span> : null}
                  </div>
                  {today >= first && today <= last ? <div aria-hidden="true" className="absolute top-0 h-6 w-px bg-foreground" style={{ left: `${percent(today)}%` }} /> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BlockFrame>
  );
}

export function MilestoneCardBlock({ block }: { block: BlockOf<"milestone-card"> }) {
  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold">{block.title}</h4>
          <p className="text-muted-foreground text-xs">{block.date}</p>
        </div>
        <StatusChip state={block.status} />
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="mb-1 font-medium text-muted-foreground text-xs uppercase tracking-wide">Deliverables</p>
          <ul className="list-disc pl-4">
            {block.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 font-medium text-muted-foreground text-xs uppercase tracking-wide">Done when</p>
          <ul className="list-disc pl-4">
            {block.exitCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </BlockFrame>
  );
}

const CHANGE_GROUPS = [
  ["added", "Added"],
  ["changed", "Changed"],
  ["fixed", "Fixed"],
  ["removed", "Removed"],
] as const;

export function ChangelogBlock({ block }: { block: BlockOf<"changelog"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex flex-col gap-4">
        {block.releases.map((release) => (
          <section key={release.version}>
            <h4 className="font-semibold">
              {release.version} {release.date ? <span className="font-normal text-muted-foreground text-xs">{release.date}</span> : null}
            </h4>
            {CHANGE_GROUPS.map(([key, label]) =>
              release[key]?.length ? (
                <div className="mt-1.5" key={key}>
                  <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">{label}</p>
                  <ul className="list-disc pl-5 text-sm">
                    {release[key]?.map((line) => (
                      <li key={line}>
                        <Rich text={line} />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null
            )}
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

export function NextStepsBlock({ block }: { block: BlockOf<"next-steps"> }) {
  const formatDate = useDateFormatter();
  const asTasks = block.steps.map((step) => `- [ ] ${step.title}${step.owner || step.due ? ` (${[step.owner, step.due].filter(Boolean).join(", ")})` : ""}`).join("\n");

  return (
    <BlockFrame caption={block.caption} card title={block.title ?? "Next steps"}>
      <ol className="flex flex-col gap-2.5">
        {block.steps.map((step, index) => (
          <li className="flex gap-3" key={step.title}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-xs">{index + 1}</span>
            <div className="min-w-0 text-sm">
              <p className="font-medium">
                <Rich text={step.title} />
              </p>
              {step.why ? (
                <p className="text-muted-foreground">
                  <Rich text={step.why} />
                </p>
              ) : null}
              {step.owner || step.due ? <p className="text-muted-foreground text-xs">{[step.owner, step.due ? formatDate(step.due) : null].filter(Boolean).join(" · ")}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex justify-end">
        <CopyButton label="Copy as tasks" text={asTasks} />
      </div>
    </BlockFrame>
  );
}
