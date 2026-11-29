import { Icon } from "@/components/icons/icon";
import type { IconName } from "@/components/icons/icon-paths";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { Rich, SafeLink } from "./core/rich";

const MAX_LIST_DEPTH = 3;

type Item = { text: string; children: readonly unknown[] };

/** Reads a list item written as plain text or as `{ text, children }`. Anything else is skipped. */
function readItem(value: unknown): Item | null {
  if (typeof value === "string") {
    return { children: [], text: value };
  }
  if (typeof value === "object" && value !== null && "text" in value && typeof value.text === "string") {
    return { children: "children" in value && Array.isArray(value.children) ? value.children : [], text: value.text };
  }
  return null;
}

type ListProps = { items: readonly unknown[]; ordered: boolean; start?: number; depth?: number };

/** A bullet or numbered list whose items may hold lists of their own, to three levels. */
function NestedList({ items, ordered, start, depth = 0 }: ListProps) {
  const Tag = ordered ? "ol" : "ul";
  const entries = items.map(readItem).filter((item): item is Item => item !== null);

  return (
    <Tag className={cn("flex flex-col gap-1 pl-5", ordered ? "list-decimal" : "list-disc")} start={ordered ? start : undefined}>
      {entries.map((item) => (
        <li className="pl-1 leading-[1.6]" key={item.text}>
          <Rich text={item.text} />
          {item.children.length > 0 && depth < MAX_LIST_DEPTH - 1 ? <NestedList depth={depth + 1} items={item.children} ordered={ordered} /> : null}
        </li>
      ))}
    </Tag>
  );
}

export function BulletListBlock({ block }: { block: BlockOf<"bullet-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <NestedList items={block.items} ordered={false} />
    </BlockFrame>
  );
}

export function NumberedListBlock({ block }: { block: BlockOf<"numbered-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <NestedList items={block.items} ordered start={block.start} />
    </BlockFrame>
  );
}

export function QuoteBlock({ block }: { block: BlockOf<"quote"> }) {
  return (
    <figure className="border-border border-l-2 pl-4">
      <blockquote className="italic leading-relaxed">
        <Rich text={block.text} />
      </blockquote>
      {block.source ? (
        <figcaption className="mt-1 text-muted-foreground text-xs">
          {block.source.href ? <SafeLink href={block.source.href}>{block.source.label}</SafeLink> : block.source.label}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function InlineCodeBlock({ block }: { block: BlockOf<"inline-code"> }) {
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-md bg-muted px-2 py-0.5 font-mono text-sm">
      {block.code}
      {block.copy ? <CopyButton label="Copy code" text={block.code} /> : null}
    </span>
  );
}

export function KeyValueListBlock({ block }: { block: BlockOf<"key-value-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]">
        {block.rows.map((row) => (
          <div className="contents" key={row.label}>
            <dt className="font-medium text-muted-foreground">{row.label}</dt>
            <dd>
              <Rich text={row.value} />
            </dd>
          </div>
        ))}
      </dl>
    </BlockFrame>
  );
}

export function DefinitionListBlock({ block }: { block: BlockOf<"definition-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <dl className="flex flex-col gap-2">
        {block.items.map((item) => (
          <div key={item.term}>
            <dt className="font-semibold">{item.term}</dt>
            <dd className="text-muted-foreground">
              <Rich text={item.definition} />
            </dd>
          </div>
        ))}
      </dl>
    </BlockFrame>
  );
}

const LIST_ICONS: Record<BlockOf<"icon-list">["items"][number]["icon"], { name: IconName; word: string }> = {
  check: { name: "check", word: "Yes" },
  cross: { name: "close", word: "No" },
  info: { name: "info", word: "Note" },
  star: { name: "spark", word: "Highlight" },
  warning: { name: "warning", word: "Warning" },
};

export function IconListBlock({ block }: { block: BlockOf<"icon-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="flex flex-col gap-1.5">
        {block.items.map((item) => (
          <li className="flex items-start gap-2.5" key={item.text}>
            <Icon className="mt-0.5 shrink-0" name={LIST_ICONS[item.icon].name} size={18} />
            <span className="sr-only">{LIST_ICONS[item.icon].word}: </span>
            <span className="leading-[1.6]">
              <Rich text={item.text} />
            </span>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

export function StepsListBlock({ block }: { block: BlockOf<"steps-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ol className="flex flex-col">
        {block.steps.map((step, index) => (
          <li className="relative flex gap-3 pb-4 last:pb-0" key={step.title}>
            {index < block.steps.length - 1 ? <span aria-hidden="true" className="absolute top-8 bottom-0 left-4 w-px bg-border" /> : null}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-sm">
              {step.done ? <Icon name="check" size={16} /> : index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1 pt-1">
              <p className={cn("font-semibold", step.done && "text-muted-foreground line-through")}>{step.title}</p>
              {step.detail ? (
                <p className="text-muted-foreground text-sm">
                  <Rich text={step.detail} />
                </p>
              ) : null}
              {step.substeps?.length ? <NestedList items={step.substeps} ordered={false} /> : null}
            </div>
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}

export function RankedListBlock({ block }: { block: BlockOf<"ranked-list"> }) {
  const top = Math.max(...block.items.map((item) => item.score ?? 0), 1);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ol className="flex flex-col gap-3">
        {block.items.map((item, index) => (
          <li className="flex gap-3" key={item.title}>
            <span className="w-6 shrink-0 font-semibold text-muted-foreground">{index + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{item.title}</span>
                {item.score === undefined ? null : (
                  <span className="text-muted-foreground text-xs">
                    {block.scoreLabel ? `${block.scoreLabel} ` : ""}
                    {item.score}
                  </span>
                )}
              </div>
              {item.score === undefined ? null : (
                <div className="well h-1.5 overflow-hidden rounded-full">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, Math.max(0, (item.score / top) * 100))}%` }} />
                </div>
              )}
              {item.why ? (
                <p className="text-muted-foreground text-sm">
                  <Rich text={item.why} />
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}

export function LinkListBlock({ block }: { block: BlockOf<"link-list"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <ul className="flex flex-col gap-2">
        {block.links.map((link) => (
          <li className="flex flex-col" key={link.href}>
            <span className="inline-flex items-center gap-1 font-medium">
              <SafeLink href={link.href}>{link.label}</SafeLink>
              <Icon name="arrowUpRight" size={14} />
            </span>
            {link.note ? (
              <span className="text-muted-foreground text-sm">
                <Rich text={link.note} />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}

export function TagListBlock({ block }: { block: BlockOf<"tag-list"> }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {block.tags.map((tag) => (
        <li className="tone-fill tone-text rounded-full px-2.5 py-0.5 font-medium text-xs" data-tone={tag.tone ?? "neutral"} key={tag.label}>
          {tag.label}
        </li>
      ))}
    </ul>
  );
}
