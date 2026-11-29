"use client";

import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-paths";
import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/meter";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { Rich } from "./core/rich";
import { STATE_TONE, STATE_WORD } from "./core/status";

const PAGE_SIZE = 50;
const ALIGN = { center: "text-center", left: "text-left", right: "text-right" } as const;

type Row = BlockOf<"table">["rows"][number];

const cellText = (value: Row[string] | undefined) => String(value ?? "");

function toCsv(columns: BlockOf<"table">["columns"], rows: readonly Row[]): string {
  const escape = (text: string) => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
  return [columns.map((column) => escape(column.label)).join(","), ...rows.map((row) => columns.map((column) => escape(cellText(row[column.key]))).join(","))].join("\n");
}

export function TableBlock({ block }: { block: BlockOf<"table"> }) {
  const [sort, setSort] = useState<{ key: string; descending: boolean } | null>(null);
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    if (!sort) {
      return block.rows;
    }
    const direction = sort.descending ? -1 : 1;
    return [...block.rows].sort((a, b) => cellText(a[sort.key]).localeCompare(cellText(b[sort.key]), undefined, { numeric: true }) * direction);
  }, [block.rows, sort]);

  const handleSort = useCallback((key: string) => {
    setSort((current) => (current?.key === key ? { descending: !current.descending, key } : { descending: false, key }));
    setPage(0);
  }, []);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="max-h-96 overflow-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-muted">
            <tr>
              {block.columns.map((column) => (
                <th aria-sort={sort?.key === column.key ? (sort.descending ? "descending" : "ascending") : undefined} className={cn("whitespace-nowrap px-3 py-2 font-semibold", ALIGN[column.align ?? "left"])} key={column.key} scope="col">
                  <button className="inline-flex items-center gap-1" onClick={() => handleSort(column.key)} type="button">
                    {column.label}
                    {sort?.key === column.key ? <Icon name={sort.descending ? "chevronDown" : "chevronUp"} size={12} /> : null}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, index) => (
              // Rows have no identity of their own; the position on this page is stable.
              // biome-ignore lint/suspicious/noArrayIndexKey: rows are plain data without ids
              <tr className="border-border border-t" key={`${page}-${index}`}>
                {block.columns.map((column) => (
                  <td className={cn("px-3 py-2 align-top", ALIGN[column.align ?? "left"])} key={column.key}>
                    <Rich text={cellText(row[column.key])} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-muted-foreground text-xs">
        <span>{rows.length} rows</span>
        <div className="flex items-center gap-1">
          {pages > 1 ? (
            <>
              <Button disabled={page === 0} onClick={() => setPage(page - 1)} size="xs" variant="ghost">
                Previous
              </Button>
              <span>
                {page + 1} / {pages}
              </span>
              <Button disabled={page >= pages - 1} onClick={() => setPage(page + 1)} size="xs" variant="ghost">
                Next
              </Button>
            </>
          ) : null}
          <CopyButton label="Copy as CSV" text={toCsv(block.columns, rows)} />
        </div>
      </div>
    </BlockFrame>
  );
}

export function ComparisonTableBlock({ block }: { block: BlockOf<"comparison-table"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="sticky left-0 bg-muted px-3 py-2 text-left font-semibold" scope="col">
                <span className="sr-only">Criterion</span>
              </th>
              {block.options.map((option, index) => (
                <th className={cn("px-3 py-2 text-left font-semibold", block.highlight === index && "text-brand")} key={option} scope="col">
                  {option}
                  {block.highlight === index ? <span className="ml-1 font-normal text-xs">Recommended</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.criteria.map((criterion) => (
              <tr className="border-border border-t" key={criterion.label}>
                <th className="sticky left-0 bg-background px-3 py-2 text-left font-medium" scope="row">
                  {criterion.label}
                </th>
                {block.options.map((option, index) => (
                  <td className={cn("px-3 py-2 align-top", block.highlight === index && "bg-brand/5")} key={option}>
                    <Rich text={criterion.values[index] ?? ""} />
                    {criterion.winner === index ? <span className="ml-1.5 font-semibold text-xs">Best</span> : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BlockFrame>
  );
}

const TREND: Record<"up" | "down" | "flat", { icon: IconName; word: string }> = {
  down: { icon: "arrowDown", word: "down" },
  flat: { icon: "chevronRight", word: "flat" },
  up: { icon: "arrowUp", word: "up" },
};

export function StatCardsBlock({ block }: { block: BlockOf<"stat-cards"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {block.stats.map((stat) => (
          <div className="raised-card flex flex-col gap-1 rounded-xl p-3.5" key={stat.label}>
            <span className="text-muted-foreground text-xs">{stat.label}</span>
            <span className="font-semibold text-2xl">{stat.value}</span>
            {stat.delta ? (
              <span className="inline-flex items-center gap-1 text-xs">
                {stat.trend ? <Icon name={TREND[stat.trend].icon} size={12} /> : null}
                {stat.delta}
                {stat.trend ? <span className="sr-only"> ({TREND[stat.trend].word})</span> : null}
              </span>
            ) : null}
            {stat.hint ? <span className="text-muted-foreground text-xs">{stat.hint}</span> : null}
          </div>
        ))}
      </div>
    </BlockFrame>
  );
}

export function ProgressBlock({ block }: { block: BlockOf<"progress"> }) {
  const unit = block.unit ? ` ${block.unit}` : "";
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{block.label}</span>
        <span className="text-muted-foreground">
          {block.value}
          {unit} of {block.max}
          {unit}
        </span>
      </div>
      <Meter label={block.label} max={block.max} value={block.value} />
    </BlockFrame>
  );
}

export function ScoreMeterBlock({ block }: { block: BlockOf<"score-meter"> }) {
  const band = [...(block.bands ?? [])].sort((a, b) => a.upTo - b.upTo).find((item) => block.score <= item.upTo);
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex items-baseline justify-between text-sm" data-tone={band?.tone ?? "neutral"}>
        <span className="font-medium">{block.label}</span>
        <span className="tone-text font-semibold">
          {block.score} / {block.scale}
        </span>
      </div>
      <Meter label={block.label} max={block.scale} value={block.score} />
    </BlockFrame>
  );
}

export function StatusIndicatorBlock({ block }: { block: BlockOf<"status-indicator"> }) {
  return (
    <div className="flex items-start gap-2.5 text-sm" data-tone={STATE_TONE[block.state]}>
      <span aria-hidden="true" className="tone-solid mt-1.5 size-2.5 shrink-0 rounded-full" />
      <div>
        <p>
          <span className="font-medium">{block.label}</span>
          <span className="tone-text ml-2 font-semibold text-xs">{STATE_WORD[block.state]}</span>
        </p>
        {block.detail ? (
          <p className="text-muted-foreground">
            <Rich text={block.detail} />
          </p>
        ) : null}
      </div>
    </div>
  );
}

const GRID = [5, 4, 3, 2, 1] as const;
const GRID_COLUMNS = [1, 2, 3, 4, 5] as const;

function riskTone(score: number) {
  if (score >= 15) {
    return "danger";
  }
  return score >= 8 ? "warning" : "neutral";
}

export function RiskMatrixBlock({ block }: { block: BlockOf<"risk-matrix"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title ?? "Risks"}>
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <span className="[writing-mode:vertical-rl] rotate-180 self-center text-muted-foreground text-xs">Impact</span>
        <div className="grid grid-cols-5 gap-1">
          {GRID.flatMap((impact) =>
            GRID_COLUMNS.map((likelihood) => {
              const here = block.risks.map((risk, index) => ({ index: index + 1, risk })).filter((item) => item.risk.impact === impact && item.risk.likelihood === likelihood);
              return (
                <div className="tone-fill flex min-h-10 flex-wrap content-center items-center justify-center gap-1 rounded-md p-1" data-tone={riskTone(impact * likelihood)} key={`${impact}-${likelihood}`}>
                  {here.map((item) => (
                    <span className="flex size-5 items-center justify-center rounded-full bg-foreground font-semibold text-background text-xs" key={item.index} title={item.risk.title}>
                      {item.index}
                    </span>
                  ))}
                </div>
              );
            })
          )}
        </div>
        <span />
        <span className="text-center text-muted-foreground text-xs">Likelihood</span>
      </div>
      <ol className="flex flex-col gap-1.5 text-sm">
        {block.risks.map((risk, index) => (
          <li className="flex gap-2" key={risk.title}>
            <span className="w-5 shrink-0 font-semibold">{index + 1}.</span>
            <span>
              {risk.title}
              {risk.mitigation ? (
                <span className="block text-muted-foreground">
                  Mitigation: <Rich text={risk.mitigation} />
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}
