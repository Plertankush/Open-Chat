"use client";

import { useCallback, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { BlockOf } from "@/lib/chat-blocks/schema";

export type FormField = BlockOf<"form">["fields"][number];
/** What a field holds: one text, or several texts for checkboxes. */
export type FieldValue = string | string[];

type FieldInputProps = {
  field: FormField;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  disabled?: boolean;
};

/** Starting value of a field: its default, or empty. */
export function initialValue(field: FormField): FieldValue {
  if (field.type === "checkbox-group") {
    return [];
  }
  if (field.type === "slider") {
    return String(field.default ?? field.min);
  }
  return "default" in field && field.default ? String(field.default) : "";
}

/** A value as one readable line, for the message that is sent. */
export function describeValue(field: FormField, value: FieldValue): string {
  const labelOf = (key: string) => ("options" in field ? (field.options.find((option) => option.value === key)?.label ?? key) : key);
  const text = Array.isArray(value) ? value.map(labelOf).join(", ") : labelOf(value);
  if (field.type === "date-picker") {
    return text.replace("|", " to ");
  }
  return field.type === "slider" && field.unit ? `${text} ${field.unit}` : text;
}

/** Why a field cannot be sent yet, or null when it is fine. */
export function fieldProblem(field: FormField, value: FieldValue): string | null {
  const empty = Array.isArray(value) ? value.length === 0 : value.trim() === "";
  if (field.required && empty) {
    return `${field.label} is required`;
  }
  if (field.type === "checkbox-group" && Array.isArray(value)) {
    if (field.min !== undefined && value.length < field.min) {
      return `${field.label}: choose at least ${field.min}`;
    }
    if (field.max !== undefined && value.length > field.max) {
      return `${field.label}: choose at most ${field.max}`;
    }
  }
  return null;
}

function Choices({ field, value, onChange, disabled }: FieldInputProps & { field: Extract<FormField, { type: "radio-group" | "checkbox-group" }> }) {
  const multiple = field.type === "checkbox-group";
  const chosen = Array.isArray(value) ? value : [value];

  const handleChange = useCallback(
    (key: string) => {
      if (!multiple) {
        onChange(key);
      } else {
        onChange(chosen.includes(key) ? chosen.filter((item) => item !== key) : [...chosen, key]);
      }
    },
    [chosen, multiple, onChange]
  );

  return (
    <div className="flex flex-col gap-1.5">
      {field.options.map((option) => (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-sm hover:bg-muted/50" key={option.value}>
          <input checked={chosen.includes(option.value)} className="mt-1 size-4 accent-brand" disabled={disabled} name={field.name ?? field.label} onChange={() => handleChange(option.value)} type={multiple ? "checkbox" : "radio"} />
          <span>
            {option.label}
            {option.hint ? <span className="block text-muted-foreground text-xs">{option.hint}</span> : null}
          </span>
        </label>
      ))}
    </div>
  );
}

function Dropdown({ field, value, onChange, disabled }: FieldInputProps & { field: Extract<FormField, { type: "dropdown" }> }) {
  const [filter, setFilter] = useState("");
  const options = field.searchable ? field.options.filter((option) => option.label.toLowerCase().includes(filter.toLowerCase())) : field.options;

  return (
    <div className="flex flex-col gap-1.5">
      {field.searchable ? <Input aria-label={`Filter ${field.label}`} onChange={(event) => setFilter(event.target.value)} placeholder="Type to filter" value={filter} /> : null}
      <select className="well h-10 rounded-lg px-3 text-sm" disabled={disabled} onChange={(event) => onChange(event.target.value)} value={typeof value === "string" ? value : ""}>
        <option value="">Choose…</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** One input, drawn by its type. Used inside forms and by the standalone input blocks. */
export function FieldInput(props: FieldInputProps) {
  const { field, value, onChange, disabled } = props;
  const text = typeof value === "string" ? value : "";

  switch (field.type) {
    case "radio-group":
    case "checkbox-group":
      return <Choices {...props} field={field} />;
    case "dropdown":
      return <Dropdown {...props} field={field} />;
    case "slider":
      return (
        <div className="flex items-center gap-3">
          <input aria-label={field.label} className="h-2 flex-1 accent-brand" disabled={disabled} max={field.max} min={field.min} onChange={(event) => onChange(event.target.value)} step={field.step ?? 1} type="range" value={text} />
          <output className="w-16 text-right font-medium text-sm">
            {text}
            {field.unit ? ` ${field.unit}` : ""}
          </output>
        </div>
      );
    case "date-picker": {
      const [from = "", to = ""] = text.split("|");
      return field.mode === "range" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label={`${field.label}, from`} className="w-auto" disabled={disabled} max={field.max} min={field.min} onChange={(event) => onChange(`${event.target.value}|${to}`)} type="date" value={from} />
          <span className="text-muted-foreground text-sm">to</span>
          <Input aria-label={`${field.label}, to`} className="w-auto" disabled={disabled} max={field.max} min={from || field.min} onChange={(event) => onChange(`${from}|${event.target.value}`)} type="date" value={to} />
        </div>
      ) : (
        <Input aria-label={field.label} className="w-auto" disabled={disabled} max={field.max} min={field.min} onChange={(event) => onChange(event.target.value)} type="date" value={text} />
      );
    }
    case "text-input":
      return field.multiline ? (
        <Textarea aria-label={field.label} disabled={disabled} maxLength={field.max} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder} rows={3} value={text} />
      ) : (
        <Input aria-label={field.label} disabled={disabled} maxLength={field.max} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder} value={text} />
      );
    default:
      return null;
  }
}
