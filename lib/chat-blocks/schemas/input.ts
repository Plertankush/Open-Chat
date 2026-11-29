import { z } from "zod";
import { base, count, num, rich, short } from "./base";

const option = z.object({ hint: short.optional(), label: short, value: short });
const field = { name: z.string().max(60).optional(), required: z.boolean().optional() };

/** Groups H and N: input blocks. Answers go back as chat messages, never to an API. */
export const radioGroup = z.object({
  ...base,
  ...field,
  default: short.optional(),
  instant: z.boolean().optional(),
  label: short,
  options: z.array(option).min(2).max(20),
  type: z.literal("radio-group"),
});

export const checkboxGroup = z.object({
  ...base,
  ...field,
  label: short,
  max: count.min(1).optional(),
  min: count.min(0).optional(),
  options: z.array(option).min(1).max(30),
  type: z.literal("checkbox-group"),
});

export const dropdown = z.object({
  ...base,
  ...field,
  label: short,
  options: z.array(option).min(2).max(200),
  searchable: z.boolean().optional(),
  type: z.literal("dropdown"),
});

export const slider = z.object({
  ...base,
  ...field,
  default: num.optional(),
  label: short,
  max: num,
  min: num,
  step: num.optional(),
  type: z.literal("slider"),
  unit: short.optional(),
});

export const datePicker = z.object({
  ...base,
  ...field,
  label: short,
  max: short.optional(),
  min: short.optional(),
  mode: z.enum(["date", "range"]),
  type: z.literal("date-picker"),
});

export const textInput = z.object({
  ...base,
  ...field,
  label: short,
  max: count.min(1).max(5000).optional(),
  multiline: z.boolean().optional(),
  placeholder: short.optional(),
  type: z.literal("text-input"),
});

/** The inputs a form may hold. */
export const formField = z.discriminatedUnion("type", [radioGroup, checkboxGroup, dropdown, slider, datePicker, textInput]);

export const form = z.object({
  ...base,
  fields: z.array(formField).min(1).max(20),
  submitLabel: short.optional(),
  type: z.literal("form"),
});

const action = z.object({
  action: z.enum(["send", "link", "copy"]),
  label: short,
  once: z.boolean().optional(),
  value: z.string().max(2000),
  variant: z.enum(["primary", "secondary", "ghost"]).optional(),
});

export const button = z.object({ ...base, ...action.shape, type: z.literal("button") });

export const actionBlock = z.object({
  ...base,
  actions: z.array(action).min(1).max(8),
  prompt: rich.optional(),
  type: z.literal("action-block"),
});

export const choiceQuestion = z.object({
  ...base,
  allowOther: z.boolean().optional(),
  allowSkip: z.boolean().optional(),
  multi: z.boolean().optional(),
  options: z.array(option).min(2).max(12),
  question: short,
  type: z.literal("choice-question"),
});

export const approvalGate = z.object({
  ...base,
  approveLabel: short,
  items: z.array(short).max(20).optional(),
  reviseLabel: short,
  summary: rich,
  title: short,
  type: z.literal("approval-gate"),
});

export const inputSchemas = [
  form,
  radioGroup,
  checkboxGroup,
  dropdown,
  slider,
  datePicker,
  button,
  actionBlock,
  choiceQuestion,
  approvalGate,
] as const;
