"use client";

import { Icon } from "@/components/icons/icon";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { MessageResponse } from "../../ai-elements/message";
import { BlockFrame } from "./core/block-frame";
import { useReplyHeadings } from "./core/heading-context";
import { Rich } from "./core/rich";

export function TldrBlock({ block }: { block: BlockOf<"tldr"> }) {
  return (
    <aside className="raised-card rounded-xl p-4">
      <p className="mb-1 font-semibold text-muted-foreground text-xs uppercase tracking-wider">In short</p>
      <p className="leading-relaxed">
        <Rich text={block.text} />
      </p>
    </aside>
  );
}

export function KeyTakeawaysBlock({ block }: { block: BlockOf<"key-takeaways"> }) {
  return (
    <BlockFrame card title={block.title ?? "Key takeaways"}>
      <ol className="flex flex-col gap-2">
        {block.points.map((point, index) => (
          <li className="flex gap-3" key={point}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-brand-foreground text-xs">{index + 1}</span>
            <span className="leading-[1.6]">
              <Rich text={point} />
            </span>
          </li>
        ))}
      </ol>
    </BlockFrame>
  );
}

export function FootnotesBlock({ block }: { block: BlockOf<"footnotes"> }) {
  return (
    <ol className="flex flex-col gap-1 border-border border-t pt-3 text-muted-foreground text-xs">
      {block.notes.map((note) => (
        <li id={`footnote-${note.n}`} key={note.n}>
          <span className="mr-1.5 font-semibold">{note.n}.</span>
          <Rich text={note.text} />
        </li>
      ))}
    </ol>
  );
}

export function MathBlockView({ block }: { block: BlockOf<"math-block"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title ?? block.label}>
      <div className="overflow-x-auto">
        <MessageResponse>{block.display === false ? `$${block.latex}$` : `$$\n${block.latex}\n$$`}</MessageResponse>
      </div>
    </BlockFrame>
  );
}

export function TocBlock({ block }: { block: BlockOf<"toc"> }) {
  const headings = useReplyHeadings().filter((heading) => heading.level <= (block.levels ?? 3));

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Contents" className="raised-card rounded-xl p-4">
      <p className="mb-2 font-semibold text-sm">{block.title ?? "Contents"}</p>
      <ul className="flex flex-col gap-1 text-sm">
        {headings.map((heading) => (
          <li key={heading.anchor} style={{ paddingLeft: `${(heading.level - 1) * 12}px` }}>
            <a className="hover:text-brand" href={`#${heading.anchor}`}>
              {heading.number ? `${heading.number} ` : ""}
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function GlossaryBlock({ block }: { block: BlockOf<"glossary"> }) {
  const terms = [...block.terms].sort((a, b) => a.term.localeCompare(b.term));
  const letters = [...new Set(terms.map((item) => item.term[0]?.toUpperCase() ?? "#"))];

  return (
    <BlockFrame caption={block.caption} title={block.title ?? "Glossary"}>
      {terms.length > 12 ? (
        <p className="flex flex-wrap gap-2 text-muted-foreground text-xs">
          {letters.map((letter) => (
            <a className="hover:text-brand" href={`#glossary-${letter}`} key={letter}>
              {letter}
            </a>
          ))}
        </p>
      ) : null}
      <dl className="flex flex-col gap-2">
        {terms.map((item, index) => {
          const letter = item.term[0]?.toUpperCase() ?? "#";
          const first = index === 0 || terms[index - 1].term[0]?.toUpperCase() !== letter;
          return (
            <div id={first ? `glossary-${letter}` : undefined} key={item.term}>
              <dt className="font-semibold">{item.term}</dt>
              <dd className="text-muted-foreground">
                <Rich text={item.meaning} />
                {item.see?.length ? <span className="ml-1 text-xs">See: {item.see.join(", ")}</span> : null}
              </dd>
            </div>
          );
        })}
      </dl>
    </BlockFrame>
  );
}

export function FaqBlock({ block }: { block: BlockOf<"faq"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {block.items.map((item, index) => (
          <details className="group px-4 py-3" key={item.question} name={`faq-${block.id ?? "block"}`} open={index === 0 ? undefined : false}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium">
              {item.question}
              <Icon className="shrink-0 transition-transform group-open:rotate-180" name="chevronDown" size={16} />
            </summary>
            <p className="mt-2 text-muted-foreground">
              <Rich text={item.answer} />
            </p>
          </details>
        ))}
      </div>
    </BlockFrame>
  );
}
