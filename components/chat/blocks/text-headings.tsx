"use client";

import { Icon } from "@/components/icons/icon";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { anchorFor, useReplyHeadings } from "./core/heading-context";
import { Rich } from "./core/rich";

const HEADING_STYLES: Record<number, string> = {
  1: "text-xl font-semibold",
  2: "text-base font-semibold",
  3: "text-sm font-semibold",
  4: "text-sm font-medium",
  5: "text-xs font-semibold uppercase tracking-wide",
  6: "text-xs font-medium text-muted-foreground",
};

const HEADING_TAGS = { 1: "h1", 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const;

export function HeadingBlock({ block }: { block: BlockOf<"heading"> }) {
  const anchor = anchorFor(block.text);
  const entry = useReplyHeadings().find((heading) => heading.anchor === anchor);
  const level = (entry?.level ?? block.level ?? 2) as keyof typeof HEADING_TAGS;
  const Tag = HEADING_TAGS[level];

  return (
    <Tag className={cn("group/heading scroll-mt-20", HEADING_STYLES[level])} id={anchor}>
      {entry?.number ? <span className="mr-2 text-muted-foreground">{entry.number}</span> : null}
      {block.text}
      {level <= 3 ? (
        <a aria-label="Link to this heading" className="ml-2 inline-flex align-middle opacity-0 transition-opacity focus-visible:opacity-100 group-hover/heading:opacity-100" href={`#${anchor}`}>
          <Icon name="link" size={14} />
        </a>
      ) : null}
    </Tag>
  );
}

export function SubheadingBlock({ block }: { block: BlockOf<"subheading"> }) {
  return (
    <p className="text-muted-foreground text-sm">
      <Rich text={block.text} />
    </p>
  );
}

export function EyebrowBlock({ block }: { block: BlockOf<"eyebrow"> }) {
  return (
    <p className="tone-text font-semibold text-xs uppercase tracking-wider" data-tone={block.tone ?? "neutral"}>
      {block.text}
    </p>
  );
}

export function TitleBlock({ block }: { block: BlockOf<"title-block"> }) {
  return (
    <header className="flex flex-col gap-2 border-border border-b pb-4">
      <h1 className="font-semibold text-2xl leading-tight">{block.title}</h1>
      {block.subtitle ? (
        <p className="text-muted-foreground">
          <Rich text={block.subtitle} />
        </p>
      ) : null}
      {block.meta?.length ? (
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
          {block.meta.map((item) => (
            <div className="flex gap-1.5" key={item.label}>
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {block.tags?.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {block.tags.map((tag) => (
            <li className="rounded-full bg-muted px-2.5 py-0.5 text-xs" key={tag}>
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}

export function ParagraphBlock({ block }: { block: BlockOf<"paragraph"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <p className="leading-[1.65]">
        <Rich text={block.text} />
      </p>
    </BlockFrame>
  );
}

export function LeadBlock({ block }: { block: BlockOf<"lead"> }) {
  return (
    <p className="text-base leading-relaxed">
      <Rich text={block.text} />
    </p>
  );
}

export function DividerBlock({ block }: { block: BlockOf<"divider"> }) {
  if (!block.label) {
    return <hr className="border-border" />;
  }
  return (
    <div className="flex items-center gap-3 text-muted-foreground text-xs">
      <hr className="flex-1 border-border" />
      {block.label}
      <hr className="flex-1 border-border" />
    </div>
  );
}
