"use client";

import { type ChangeEvent, useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findBlanks, type Blank } from "@/lib/artifacts/blanks";
import { type Finding, REVIEW_ORDER, REVIEW_TITLE, reviewArtifact } from "@/lib/artifacts/review";
import { completeness } from "@/lib/artifacts/templates";

function Completeness({ content, typeId }: { content: string; typeId: string }) {
  const { empty, filled, missing, total } = completeness(content, typeId);
  if (total === 0) {
    return null;
  }
  const todo = [...missing, ...empty];

  return (
    <section className="flex flex-col gap-1">
      <h3 className="font-semibold text-sm">
        {filled} of {total} sections written
      </h3>
      {todo.length > 0 ? <p className="text-muted-foreground text-xs">Still to write: {todo.join(", ")}.</p> : null}
    </section>
  );
}

function Findings({ findings }: { findings: Finding[] }) {
  if (findings.length === 0) {
    return <p className="text-muted-foreground text-sm">No problems found.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {REVIEW_ORDER.map((kind) => {
        const items = findings.filter((finding) => finding.kind === kind);
        return items.length === 0 ? null : (
          <section className="flex flex-col gap-1" key={kind}>
            <h3 className="font-semibold text-sm">{REVIEW_TITLE[kind]}</h3>
            <ul className="flex flex-col gap-1 text-muted-foreground text-xs">
              {items.map((item) => (
                <li key={`${item.where ?? ""}-${item.message}`}>{item.where ? `${item.where}: ${item.message}` : item.message}</li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

type BlankRowProps = { blank: Blank; onFill: (name: string, value: string) => void };

function BlankRow({ blank, onFill }: BlankRowProps) {
  const [value, setValue] = useState("");
  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value), []);
  const handleFill = useCallback(() => onFill(blank.name, value.trim()), [blank.name, onFill, value]);

  return (
    <li className="flex items-center gap-2">
      <Input aria-label={`${blank.name} (${blank.count})`} onChange={handleChange} placeholder={`${blank.name} (${blank.count})`} value={value} />
      <Button disabled={value.trim() === ""} onClick={handleFill} size="sm" variant="outline">
        Fill
      </Button>
    </li>
  );
}

function Blanks({ content, onFill }: { content: string; onFill: (name: string, value: string) => void }) {
  const blanks = useMemo(() => findBlanks(content), [content]);
  if (blanks.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-semibold text-sm">Blanks to fill</h3>
      <ul className="flex flex-col gap-2">
        {blanks.map((blank) => (
          <BlankRow blank={blank} key={blank.name} onFill={onFill} />
        ))}
      </ul>
    </section>
  );
}

type ReviewPanelProps = {
  content: string;
  typeId: string;
  /** Fills a placeholder everywhere it appears. */
  onFillBlank: (name: string, value: string) => void;
};

/** What is missing or wrong in a document: sections to write, checks that failed, and placeholders to fill. */
export function ReviewPanel({ content, typeId, onFillBlank }: ReviewPanelProps) {
  const findings = useMemo(() => reviewArtifact(content, typeId), [content, typeId]);

  return (
    <div className="flex flex-col gap-5">
      <Completeness content={content} typeId={typeId} />
      <Findings findings={findings} />
      <Blanks content={content} onFill={onFillBlank} />
    </div>
  );
}
