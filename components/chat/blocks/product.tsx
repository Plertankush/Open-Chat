import { Icon } from "@/components/icons/icon";
import { Meter } from "@/components/ui/meter";
import { normaliseWeights, progressBetween, weightedTotals } from "@/lib/chat-blocks/calc";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { LabeledList, Pill } from "./core/labeled-list";
import { Rich, SafeLink } from "./core/rich";

const IDEA_STATUS = { explored: "Explored", planning: "Planning", raw: "Raw", validated: "Validated" } as const;

export function IdeaCardBlock({ block }: { block: BlockOf<"idea-card"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-base">{block.name}</h4>
        <Pill>{IDEA_STATUS[block.status]}</Pill>
      </div>
      <p className="leading-[1.6]">
        <Rich text={block.oneLiner} />
      </p>
      <dl className="grid gap-3 text-sm sm:grid-cols-3">
        {[
          ["Problem", block.problem],
          ["For", block.audience],
          ["Value", block.value],
        ].map(([label, text]) => (
          <div key={label}>
            <dt className="font-medium text-muted-foreground text-xs uppercase tracking-wide">{label}</dt>
            <dd className="leading-[1.55]">
              <Rich text={text} />
            </dd>
          </div>
        ))}
      </dl>
    </BlockFrame>
  );
}

export function PersonaCardBlock({ block }: { block: BlockOf<"persona-card"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div>
        <h4 className="font-semibold text-base">{block.name}</h4>
        <p className="text-muted-foreground text-sm">{block.role}</p>
      </div>
      {block.quote ? (
        <blockquote className="border-border border-l-2 pl-3 text-sm italic">
          <Rich text={block.quote} />
        </blockquote>
      ) : null}
      {block.context ? (
        <p className="text-sm leading-[1.55]">
          <Rich text={block.context} />
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <LabeledList items={block.goals} label="Goals" />
        <LabeledList items={block.frustrations} label="Frustrations" />
      </div>
    </BlockFrame>
  );
}

export function UserStoryCardBlock({ block }: { block: BlockOf<"user-story-card"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex flex-wrap items-center gap-2">
        {block.storyId ? <span className="font-mono text-muted-foreground text-xs">{block.storyId}</span> : null}
        {block.priority ? <Pill>{block.priority}</Pill> : null}
        {block.estimate ? <Pill>{block.estimate}</Pill> : null}
      </div>
      <p className="leading-[1.6]">
        As a <strong className="font-semibold">{block.asA}</strong>, I want <strong className="font-semibold">{block.iWant}</strong>, so that {block.soThat}.
      </p>
      <LabeledList items={block.acceptance} label="Acceptance criteria" />
    </BlockFrame>
  );
}

export function RequirementCardBlock({ block }: { block: BlockOf<"requirement-card"> }) {
  return (
    <BlockFrame caption={block.caption} card>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-muted-foreground text-xs">{block.reqId}</span>
        <Pill>{block.priority}</Pill>
        {block.requirementType ? <Pill>{block.requirementType === "functional" ? "Functional" : "Non-functional"}</Pill> : null}
        {block.status ? <Pill>{block.status}</Pill> : null}
      </div>
      <h4 className="font-semibold text-base">{block.title}</h4>
      <p className="text-sm leading-[1.55]">
        <Rich text={block.description} />
      </p>
      <p className="text-sm leading-[1.55]">
        <span className="font-medium text-muted-foreground text-xs uppercase tracking-wide">Done when </span>
        <Rich text={block.acceptance} />
      </p>
    </BlockFrame>
  );
}

const SWOT_QUADRANTS = [
  { key: "strengths", label: "Strengths" },
  { key: "weaknesses", label: "Weaknesses" },
  { key: "opportunities", label: "Opportunities" },
  { key: "threats", label: "Threats" },
] as const;

export function SwotBlock({ block }: { block: BlockOf<"swot"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="grid gap-2 sm:grid-cols-2">
        {SWOT_QUADRANTS.map(({ key, label }) => (
          <div className="rounded-xl border border-border p-3" key={key}>
            <LabeledList items={block[key]} label={label} rich />
          </div>
        ))}
      </div>
    </BlockFrame>
  );
}

const MOSCOW_COLUMNS = [
  { key: "must", label: "Must have" },
  { key: "should", label: "Should have" },
  { key: "could", label: "Could have" },
  { key: "wont", label: "Won't have (now)" },
] as const;

export function MoscowBoardBlock({ block }: { block: BlockOf<"moscow-board"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {MOSCOW_COLUMNS.map(({ key, label }) => (
          <section className="flex flex-col gap-2 rounded-xl border border-border p-3" key={key}>
            <h5 className="font-semibold text-sm">
              {label} <span className="font-normal text-muted-foreground">({block[key].length})</span>
            </h5>
            {block[key].map((item) => (
              <div className="rounded-lg bg-muted/50 px-2.5 py-2 text-sm" key={item.title}>
                {item.title}
                {item.note ? <span className="block text-muted-foreground text-xs">{item.note}</span> : null}
              </div>
            ))}
          </section>
        ))}
      </div>
    </BlockFrame>
  );
}

const QUADRANTS = [
  { effort: [1, 2, 3], impact: [4, 5], name: "Quick wins" },
  { effort: [4, 5], impact: [4, 5], name: "Big bets" },
  { effort: [1, 2, 3], impact: [1, 2, 3], name: "Fill-ins" },
  { effort: [4, 5], impact: [1, 2, 3], name: "Avoid" },
] as const;

export function ImpactEffortMatrixBlock({ block }: { block: BlockOf<"impact-effort-matrix"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <p className="text-muted-foreground text-xs">Impact goes up, effort goes right (1 low, 5 high).</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {QUADRANTS.map((quadrant) => {
          const items = block.items.filter((item) => (quadrant.effort as readonly number[]).includes(item.effort) && (quadrant.impact as readonly number[]).includes(item.impact));
          return (
            <section className="rounded-xl border border-border p-3" key={quadrant.name}>
              <h5 className="mb-1.5 font-semibold text-sm">{quadrant.name}</h5>
              {items.length === 0 ? <p className="text-muted-foreground text-xs">Nothing here</p> : null}
              <ul className="flex flex-col gap-1 text-sm">
                {items.map((item) => (
                  <li key={item.title}>
                    {item.title} <span className="text-muted-foreground text-xs">impact {item.impact}, effort {item.effort}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </BlockFrame>
  );
}

export function WeightedScorecardBlock({ block }: { block: BlockOf<"weighted-scorecard"> }) {
  const scale = block.scale && block.scale > 0 ? block.scale : 5;
  const weights = normaliseWeights(block.criteria.map((criterion) => criterion.weight));
  const totals = weightedTotals(block.criteria.map((criterion) => criterion.weight), block.options);
  const best = Math.max(...totals);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="px-3 py-2 text-left font-semibold" scope="col">
                Option
              </th>
              {block.criteria.map((criterion, index) => (
                <th className="px-3 py-2 text-right font-semibold" key={criterion.name} scope="col">
                  {criterion.name}
                  <span className="block font-normal text-muted-foreground text-xs">{Math.round(weights[index] * 100)}%</span>
                </th>
              ))}
              <th className="px-3 py-2 text-right font-semibold" scope="col">
                Total / {scale}
              </th>
            </tr>
          </thead>
          <tbody>
            {block.options.map((option, row) => (
              <tr className="border-border border-t" key={option.name}>
                <th className="px-3 py-2 text-left font-medium" scope="row">
                  {option.name}
                </th>
                {block.criteria.map((criterion, column) => (
                  <td className="px-3 py-2 text-right tabular-nums" key={criterion.name}>
                    {option.scores[column] ?? "–"}
                  </td>
                ))}
                <td className={cn("px-3 py-2 text-right font-semibold tabular-nums", totals[row] === best && "text-brand")}>
                  {totals[row].toFixed(2)}
                  {totals[row] === best && block.options.length > 1 ? <span className="ml-1 font-normal text-xs">Highest</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BlockFrame>
  );
}

export function OkrBlock({ block }: { block: BlockOf<"okr"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-semibold text-base">{block.objective}</h4>
        {block.period ? <Pill>{block.period}</Pill> : null}
      </div>
      <ul className="flex flex-col gap-3">
        {block.keyResults.map((result) => {
          const progress = progressBetween(result.start, result.current, result.target);
          return (
            <li className="flex flex-col gap-1" key={result.text}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>{result.text}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {result.current} / {result.target} · {Math.round(progress * 100)}%
                </span>
              </div>
              <Meter label={result.text} max={100} value={progress * 100} />
            </li>
          );
        })}
      </ul>
    </BlockFrame>
  );
}

export function MetricDefinitionBlock({ block }: { block: BlockOf<"metric-definition"> }) {
  const rows = [
    ["Formula", block.formula],
    ["Source", block.source],
    ["Target", block.target],
    ["Cadence", block.cadence],
    ["Owner", block.owner],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <h4 className="font-semibold text-base">{block.name}</h4>
      <p className="text-sm leading-[1.55]">
        <Rich text={block.meaning} />
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.map(([label, value]) => (
          <div className="contents" key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{label === "Formula" ? <code className="font-mono text-[0.9em]">{value}</code> : value}</dd>
          </div>
        ))}
      </dl>
    </BlockFrame>
  );
}

type SourceRef = NonNullable<BlockOf<"competitor-card">["sources"]>[number];

function SourceLinks({ sources }: { sources: readonly SourceRef[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {sources.map((source) => (
        <li key={`${source.label}-${source.href ?? ""}`}>{source.href ? <SafeLink href={source.href}>{source.label}</SafeLink> : source.label}</li>
      ))}
    </ul>
  );
}

export function CompetitorCardBlock({ block }: { block: BlockOf<"competitor-card"> }) {
  const sources = block.sources ?? [];
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-base">{block.url ? <SafeLink href={block.url}>{block.name}</SafeLink> : block.name}</h4>
        {sources.length === 0 ? <Pill>Unverified, no sources</Pill> : null}
      </div>
      <p className="text-sm leading-[1.55]">
        <Rich text={block.positioning} />
      </p>
      {block.pricing ? (
        <p className="text-sm">
          <span className="text-muted-foreground">Pricing: </span>
          {block.pricing}
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <LabeledList items={block.strengths} label="Strengths" rich />
        <LabeledList items={block.weaknesses} label="Weaknesses" rich />
      </div>
      {sources.length > 0 ? <SourceLinks sources={sources} /> : null}
    </BlockFrame>
  );
}

const CONFIDENCE = { high: "High", low: "Low", medium: "Medium" } as const;

export function EvidenceCardBlock({ block }: { block: BlockOf<"evidence-card"> }) {
  const sources = block.sources ?? [];
  const confidence = sources.length === 0 ? "low" : block.confidence;
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold leading-[1.5]">
          <Rich text={block.claim} />
        </p>
        <Pill>{CONFIDENCE[confidence]} confidence</Pill>
      </div>
      <LabeledList items={block.evidence} label="Evidence" rich />
      {sources.length > 0 ? <SourceLinks sources={sources} /> : <p className="text-muted-foreground text-xs">No sources given, so confidence is shown as low.</p>}
    </BlockFrame>
  );
}

export function RaciMatrixBlock({ block }: { block: BlockOf<"raci-matrix"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="px-3 py-2 text-left font-semibold" scope="col">
                Task
              </th>
              {block.roles.map((role) => (
                <th className="px-3 py-2 text-center font-semibold" key={role} scope="col">
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.tasks.map((task) => {
              const accountable = task.assignments.filter((value) => value === "A").length;
              return (
                <tr className="border-border border-t" key={task.name}>
                  <th className="px-3 py-2 text-left font-medium" scope="row">
                    {task.name}
                    {accountable === 1 ? null : (
                      <span className="tone-text ml-2 inline-flex items-center gap-1 font-normal text-xs" data-tone="warning">
                        <Icon name="warning" size={12} />
                        {accountable === 0 ? "No one accountable" : "More than one accountable"}
                      </span>
                    )}
                  </th>
                  {block.roles.map((role, index) => (
                    <td className={cn("px-3 py-2 text-center font-mono", task.assignments[index] === "A" && "font-bold text-brand")} key={role}>
                      {task.assignments[index] || "–"}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-muted-foreground text-xs">R responsible, A accountable, C consulted, I informed.</p>
    </BlockFrame>
  );
}
