"use client";

import { type KeyboardEvent, useCallback, useId, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { isSafeLink } from "@/lib/chat-blocks/safe-url";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { ChildBlocks } from "./core/nesting";
import { Rich } from "./core/rich";

type CardData = BlockOf<"card-grid">["cards"][number];

function CardView({ card }: { card: CardData }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold">{card.title}</h4>
        {card.badge ? <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">{card.badge}</span> : null}
      </div>
      {card.body ? (
        <p className="text-muted-foreground text-sm leading-[1.6]">
          <Rich text={card.body} />
        </p>
      ) : null}
      {card.meta?.length ? <p className="text-muted-foreground text-xs">{card.meta.join(" · ")}</p> : null}
    </>
  );
  const className = "raised-card flex min-w-0 flex-col gap-1.5 rounded-xl p-4";

  return card.href && isSafeLink(card.href) ? (
    <a className={cn(className, "transition-colors hover:bg-muted/40")} href={card.href} rel="noopener noreferrer" target="_blank">
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function CardBlock({ block }: { block: BlockOf<"card"> }) {
  return <CardView card={block} />;
}

export function CardGridBlock({ block }: { block: BlockOf<"card-grid"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className={cn("grid grid-cols-1 gap-3", block.columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2")}>
        {block.cards.map((card) => (
          <CardView card={card} key={card.title} />
        ))}
      </div>
    </BlockFrame>
  );
}

const COLUMN_CLASSES = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

export function ColumnsBlock({ block }: { block: BlockOf<"columns"> }) {
  const count = block.columns.length as keyof typeof COLUMN_CLASSES;
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className={cn("grid grid-cols-1 gap-4", COLUMN_CLASSES[count])}>
        {block.columns.map((items, index) => (
          // Columns are positional by nature.
          // biome-ignore lint/suspicious/noArrayIndexKey: column order is the identity
          <ChildBlocks items={items} key={index} />
        ))}
      </div>
    </BlockFrame>
  );
}

export function TabsBlock({ block }: { block: BlockOf<"tabs"> }) {
  const [active, setActive] = useState(0);
  const prefix = useId();

  const handleKey = useCallback(
    (event: KeyboardEvent) => {
      const last = block.tabs.length - 1;
      if (event.key === "ArrowRight") {
        setActive((current) => (current === last ? 0 : current + 1));
      } else if (event.key === "ArrowLeft") {
        setActive((current) => (current === 0 ? last : current - 1));
      } else {
        return;
      }
      event.preventDefault();
    },
    [block.tabs.length]
  );

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div aria-label={block.title ?? "Views"} className="flex gap-1 overflow-x-auto border-border border-b" onKeyDown={handleKey} role="tablist">
        {block.tabs.map((tab, index) => (
          <button
            aria-controls={`${prefix}-panel-${index}`}
            aria-selected={active === index}
            className={cn("-mb-px shrink-0 border-b-2 px-3 py-2 font-medium text-sm", active === index ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
            id={`${prefix}-tab-${index}`}
            key={tab.label}
            onClick={() => setActive(index)}
            role="tab"
            tabIndex={active === index ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div aria-labelledby={`${prefix}-tab-${active}`} id={`${prefix}-panel-${active}`} role="tabpanel">
        <ChildBlocks items={block.tabs[active]?.blocks ?? []} />
      </div>
    </BlockFrame>
  );
}

function Disclosure({ summary, open, name, children }: { summary: string; open?: boolean; name?: string; children: React.ReactNode }) {
  return (
    <details className="group px-4 py-3" name={name} open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium">
        {summary}
        <Icon className="shrink-0 transition-transform group-open:rotate-180" name="chevronDown" size={16} />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

export function AccordionBlock({ block }: { block: BlockOf<"accordion"> }) {
  const name = useId();
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {block.items.map((item) => (
          <Disclosure key={item.title} name={block.single ? name : undefined} open={item.open} summary={item.title}>
            <ChildBlocks items={item.blocks} />
          </Disclosure>
        ))}
      </div>
    </BlockFrame>
  );
}

export function ExpandableBlock({ block }: { block: BlockOf<"expandable"> }) {
  return (
    <div className="rounded-xl border border-border">
      <Disclosure open={block.open} summary={block.summary}>
        <ChildBlocks items={block.blocks} />
      </Disclosure>
    </div>
  );
}

export function GroupBlock({ block }: { block: BlockOf<"group"> }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-xl border border-border p-4", block.tone && "tone-fill")} data-tone={block.tone}>
      {block.title ? <h4 className="font-semibold">{block.title}</h4> : null}
      <ChildBlocks items={block.blocks} />
    </section>
  );
}
