"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isSafeLink } from "@/lib/chat-blocks/safe-url";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";
import { describeValue, FieldInput, type FieldValue, fieldProblem, type FormField, initialValue } from "./core/field-input";
import { Rich } from "./core/rich";
import { useBlockSend } from "./core/use-block-send";

/** Shown under an input block when there is no chat to answer in. */
function NoChatNote() {
  return <p className="text-muted-foreground text-xs">Open this reply in a chat to answer.</p>;
}

function SentNote() {
  return <p className="text-muted-foreground text-xs">Answer sent.</p>;
}

export function FormBlock({ block }: { block: BlockOf<"form"> }) {
  const send = useBlockSend();
  const [values, setValues] = useState<Record<string, FieldValue>>(() => Object.fromEntries(block.fields.map((field) => [field.name ?? field.label, initialValue(field)])));
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleChange = useCallback((key: string, value: FieldValue) => setValues((current) => ({ ...current, [key]: value })), []);

  const handleSubmit = useCallback(() => {
    for (const field of block.fields) {
      const found = fieldProblem(field, values[field.name ?? field.label]);
      if (found) {
        setProblem(found);
        return;
      }
    }
    setProblem(null);
    const lines = block.fields.map((field) => `- ${field.label}: ${describeValue(field, values[field.name ?? field.label]) || "(no answer)"}`);
    send?.(`${block.title ?? "My answers"}:\n${lines.join("\n")}`);
    setSent(true);
  }, [block.fields, block.title, send, values]);

  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        {block.fields.map((field) => {
          const key = field.name ?? field.label;
          return (
            <fieldset className="flex flex-col gap-1.5" disabled={sent || !send} key={key}>
              <legend className="mb-1 font-medium text-sm">
                {field.label}
                {field.required ? <span aria-hidden="true"> *</span> : null}
              </legend>
              <FieldInput field={field} onChange={(value) => handleChange(key, value)} value={values[key]} />
            </fieldset>
          );
        })}
        {problem ? (
          <p className="tone-text text-sm" data-tone="danger" role="alert">
            {problem}
          </p>
        ) : null}
        <div className="flex items-center gap-3">
          <Button disabled={sent || !send} type="submit">
            {block.submitLabel ?? "Send"}
          </Button>
          {sent ? <SentNote /> : null}
          {send ? null : <NoChatNote />}
        </div>
      </form>
    </BlockFrame>
  );
}

/** An input block used on its own: it asks one thing and sends the answer. */
function StandaloneField({ field, instant }: { field: FormField; instant?: boolean }) {
  const send = useBlockSend();
  const [value, setValue] = useState<FieldValue>(() => initialValue(field));
  const [sent, setSent] = useState(false);

  const submit = useCallback(
    (next: FieldValue) => {
      const problem = fieldProblem(field, next);
      if (problem) {
        return;
      }
      send?.(`${field.label}: ${describeValue(field, next)}`);
      setSent(true);
    },
    [field, send]
  );

  const handleChange = useCallback(
    (next: FieldValue) => {
      setValue(next);
      if (instant) {
        submit(next);
      }
    },
    [instant, submit]
  );

  return (
    <BlockFrame caption={field.caption} card title={field.label}>
      <fieldset disabled={sent || !send}>
        <FieldInput field={field} onChange={handleChange} value={value} />
      </fieldset>
      <div className="flex items-center gap-3">
        {instant ? null : (
          <Button disabled={sent || !send || fieldProblem(field, value) !== null} onClick={() => submit(value)} size="sm" type="button">
            Send
          </Button>
        )}
        {sent ? <SentNote /> : null}
        {send ? null : <NoChatNote />}
      </div>
    </BlockFrame>
  );
}

export function RadioGroupBlock({ block }: { block: BlockOf<"radio-group"> }) {
  return <StandaloneField field={block} instant={block.instant} />;
}
export function CheckboxGroupBlock({ block }: { block: BlockOf<"checkbox-group"> }) {
  return <StandaloneField field={block} />;
}
export function DropdownBlock({ block }: { block: BlockOf<"dropdown"> }) {
  return <StandaloneField field={block} />;
}
export function SliderBlock({ block }: { block: BlockOf<"slider"> }) {
  return <StandaloneField field={block} />;
}
export function DatePickerBlock({ block }: { block: BlockOf<"date-picker"> }) {
  return <StandaloneField field={block} />;
}

type ActionData = BlockOf<"action-block">["actions"][number];

const BUTTON_VARIANT = { ghost: "ghost", primary: "default", secondary: "secondary" } as const;

function ActionButton({ action }: { action: ActionData }) {
  const send = useBlockSend();
  const [used, setUsed] = useState(false);

  const handleClick = useCallback(() => {
    send?.(action.value);
    setUsed(true);
  }, [action.value, send]);

  if (action.action === "copy") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-border pl-3 text-sm">
        {action.label}
        <CopyButton label={`Copy: ${action.label}`} text={action.value} />
      </span>
    );
  }
  if (action.action === "link") {
    return isSafeLink(action.value) ? (
      <Button asChild variant={action.variant ? BUTTON_VARIANT[action.variant] : "outline"}>
        <a href={action.value} rel="noopener noreferrer" target="_blank">
          {action.label}
        </a>
      </Button>
    ) : null;
  }
  return (
    <Button disabled={!send || (action.once === true && used)} onClick={handleClick} type="button" variant={BUTTON_VARIANT[action.variant ?? "primary"]}>
      {action.label}
    </Button>
  );
}

export function ButtonBlock({ block }: { block: BlockOf<"button"> }) {
  return <ActionButton action={block} />;
}

export function ActionBlockView({ block }: { block: BlockOf<"action-block"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      {block.prompt ? (
        <p className="text-sm">
          <Rich text={block.prompt} />
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {block.actions.map((action) => (
          <ActionButton action={action} key={action.label} />
        ))}
      </div>
    </BlockFrame>
  );
}

export function ChoiceQuestionBlock({ block }: { block: BlockOf<"choice-question"> }) {
  const send = useBlockSend();
  const [chosen, setChosen] = useState<string[]>([]);
  const [other, setOther] = useState("");
  const [answered, setAnswered] = useState<string | null>(null);

  const answer = useCallback(
    (text: string) => {
      send?.(`${block.question}\n${text}`);
      setAnswered(text);
    },
    [block.question, send]
  );

  const handleOption = useCallback(
    (value: string) => {
      const label = block.options.find((option) => option.value === value)?.label ?? value;
      if (block.multi) {
        setChosen((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]));
      } else {
        answer(label);
      }
    },
    [answer, block.multi, block.options]
  );

  const handleSendMany = useCallback(() => {
    const labels = chosen.map((value) => block.options.find((option) => option.value === value)?.label ?? value);
    answer([...labels, ...(other.trim() ? [other.trim()] : [])].join(", "));
  }, [answer, block.options, chosen, other]);

  const handleSendOther = useCallback(() => answer(other.trim()), [answer, other]);

  const handleOtherKey = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== "Enter" || !other.trim()) {
        return;
      }
      event.preventDefault();
      if (block.multi) {
        handleSendMany();
      } else {
        handleSendOther();
      }
    },
    [block.multi, handleSendMany, handleSendOther, other]
  );

  const locked = answered !== null || !send;

  return (
    <BlockFrame caption={block.caption} card>
      <p className="font-semibold">{block.question}</p>
      <div className="flex flex-col gap-1.5">
        {block.options.map((option) => (
          <button
            aria-pressed={chosen.includes(option.value)}
            className={cn("rounded-xl border border-border px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/50 disabled:opacity-60", chosen.includes(option.value) && "border-foreground bg-muted/60")}
            disabled={locked}
            key={option.value}
            onClick={() => handleOption(option.value)}
            type="button"
          >
            {option.label}
            {option.hint ? <span className="block text-muted-foreground text-xs">{option.hint}</span> : null}
          </button>
        ))}
      </div>
      {block.allowOther ? (
        <Input aria-label="Another answer" disabled={locked} onChange={(event) => setOther(event.target.value)} onKeyDown={handleOtherKey} placeholder="Something else…" value={other} />
      ) : null}
      <div className="flex items-center gap-2">
        {block.multi || block.allowOther ? (
          <Button disabled={locked || (chosen.length === 0 && !other.trim())} onClick={block.multi ? handleSendMany : handleSendOther} size="sm" type="button">
            Send
          </Button>
        ) : null}
        {block.allowSkip ? (
          <Button disabled={locked} onClick={() => answer("Skip this question")} size="sm" type="button" variant="ghost">
            Skip
          </Button>
        ) : null}
        {answered ? <p className="text-muted-foreground text-xs">Answered: {answered}</p> : null}
        {send ? null : <NoChatNote />}
      </div>
    </BlockFrame>
  );
}

export function ApprovalGateBlock({ block }: { block: BlockOf<"approval-gate"> }) {
  const send = useBlockSend();
  const [revising, setRevising] = useState(false);
  const [note, setNote] = useState("");
  const [outcome, setOutcome] = useState<"approved" | "revised" | null>(null);

  const handleApprove = useCallback(() => {
    send?.(`${block.approveLabel}: ${block.title}`);
    setOutcome("approved");
  }, [block.approveLabel, block.title, send]);

  const handleRevise = useCallback(() => {
    send?.(`${block.reviseLabel}: ${block.title}\n${note.trim()}`);
    setOutcome("revised");
  }, [block.reviseLabel, block.title, note, send]);

  const locked = outcome !== null || !send;

  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <p className="leading-[1.6]">
        <Rich text={block.summary} />
      </p>
      {block.items?.length ? (
        <ul className="list-disc pl-5 text-sm">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {revising && !outcome ? <Textarea aria-label="What should change" onChange={(event) => setNote(event.target.value)} placeholder="What should change?" value={note} /> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={locked} onClick={handleApprove} type="button">
          {block.approveLabel}
        </Button>
        {revising ? (
          <Button disabled={locked || !note.trim()} onClick={handleRevise} type="button" variant="outline">
            Send changes
          </Button>
        ) : (
          <Button disabled={locked} onClick={() => setRevising(true)} type="button" variant="outline">
            {block.reviseLabel}
          </Button>
        )}
        {outcome ? <p className="text-muted-foreground text-xs">{outcome === "approved" ? "Approved." : "Changes sent."}</p> : null}
        {send ? null : <NoChatNote />}
      </div>
    </BlockFrame>
  );
}
