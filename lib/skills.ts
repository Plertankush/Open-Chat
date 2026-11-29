import type { IconName } from "@/components/icons/icon-paths";
import type { CustomSkill, Preferences } from "@/lib/preferences";

export const SKILL_CATEGORIES = [
  "Writing",
  "Research",
  "Learning",
  "Productivity",
  "Coding",
  "Data",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** A kind of work the assistant can do, as shown on the Skills page and in the chat picker. */
export type Skill = {
  id: string;
  category: SkillCategory;
  name: string;
  /** One line about what the skill does. */
  description: string;
  icon: IconName;
  /** What the person should bring. */
  inputs: string[];
  /** What the person gets back. */
  outputs: string[];
  /** How the work goes, in order. */
  steps: string[];
  /** The person's own instructions (custom skills only). */
  instructions: string;
  isCustom: boolean;
};

/** What every skill of a category does, step by step. */
const STEPS_BY_CATEGORY: Record<SkillCategory, string[]> = {
  Coding: [
    "Read the code and what it should do",
    "Find the parts that matter",
    "Explain or check each part",
    "List the problems and the fixes",
  ],
  Data: [
    "Read the data and what you want from it",
    "Look for gaps, errors and patterns",
    "Pick the clearest way to show or fix it",
    "Return the result with a short note",
  ],
  Learning: [
    "Read the topic and your level",
    "Break it into small parts",
    "Explain each part with an example",
    "Check what you understood",
  ],
  Other: [
    "Read your request and your instructions",
    "Do the work the skill describes",
    "Return the result in the shape you asked for",
  ],
  Productivity: [
    "Read what you need to get done",
    "Sort it by importance and time",
    "Turn it into clear steps or notes",
    "Mark what is left open",
  ],
  Research: [
    "Read your question and what you already know",
    "Collect and compare what matters",
    "Separate facts from guesses",
    "Summarise the findings and the questions left",
  ],
  Writing: [
    "Read your text or notes and the tone you want",
    "Draft or fix the text",
    "Check clarity and tone",
    "Return the result and a list of changes",
  ],
};

/** id, name, category, icon, description, inputs, outputs. Inputs and outputs are separated by ";". */
type SkillRow = readonly [
  id: string,
  name: string,
  category: SkillCategory,
  icon: IconName,
  description: string,
  inputs: string,
  outputs: string,
];

const SKILL_ROWS: readonly SkillRow[] = [
  ["summarize", "Summarize", "Writing", "file", "Shortens a long text and keeps the main points.", "Text or a link; Preferred length", "Short summary; Key points"],
  ["proofread", "Proofread", "Writing", "check", "Fixes spelling, grammar and unclear sentences.", "Your text; Tone", "Corrected text; List of changes"],
  ["rewrite-tone", "Rewrite in a Tone", "Writing", "file", "Rewrites a text to sound formal, friendly or plain.", "Your text; Target tone", "Rewritten text"],
  ["email-draft", "Email Draft", "Writing", "file", "Writes a clear email from a few notes.", "Notes; Who it is for", "Subject line; Email body"],
  ["post-outline", "Outline a Post", "Writing", "list", "Turns a topic into an outline with headings.", "Topic; Audience", "Outline with headings"],
  ["fact-check", "Fact Check", "Research", "shield", "Separates claims that can be checked from opinions.", "Text or claims", "Claims with notes on what to verify"],
  ["compare-options", "Compare Options", "Research", "blocks", "Lines up choices side by side with pros and cons.", "Options; What matters to you", "Comparison table; Short recommendation"],
  ["topic-overview", "Topic Overview", "Research", "microscope", "Gives a short map of a topic and where to read more.", "Topic", "Overview; Questions worth asking"],
  ["explain-simply", "Explain Simply", "Learning", "idea", "Explains a hard topic in plain words.", "Topic; Your level", "Plain explanation; Example"],
  ["study-guide", "Study Guide", "Learning", "books", "Turns notes into key terms and practice questions.", "Notes or a chapter", "Key terms; Practice questions"],
  ["quiz-me", "Quiz Me", "Learning", "checklist", "Asks questions on a topic and checks the answers.", "Topic; Number of questions", "Questions; Answer notes"],
  ["meeting-notes", "Meeting Notes", "Productivity", "list", "Turns a messy transcript into notes and action items.", "Transcript or notes", "Summary; Action items"],
  ["task-breakdown", "Task Breakdown", "Productivity", "checklist", "Splits a big task into small steps.", "The task; Deadline", "Ordered steps"],
  ["day-schedule", "Day Schedule", "Productivity", "dashboard", "Fits tasks into a realistic day.", "Tasks; Free hours", "Time-blocked schedule"],
  ["brainstorm", "Brainstorm", "Productivity", "idea", "Gives many ideas on a topic, then narrows them.", "Topic; Limits", "Idea list; Top picks"],
  ["explain-code", "Explain Code", "Coding", "brainCircuit", "Explains what a piece of code does, step by step.", "Code", "Plain explanation"],
  ["code-review", "Code Review", "Coding", "eye", "Points out bugs, risks and unclear parts in code.", "Code; What it should do", "List of issues; Suggested fixes"],
  ["debug-help", "Debug Help", "Coding", "shield", "Finds likely causes of an error message.", "Error message; Code", "Likely causes; Things to try"],
  ["test-ideas", "Test Ideas", "Coding", "check", "Lists test cases for a function or feature.", "Code or a description", "Test case list"],
  ["security-basics", "Security Basics", "Coding", "lock", "Looks for common security mistakes in code.", "Code", "Weak spots; Fixes"],
  ["clean-table", "Clean a Table", "Data", "dashboard", "Suggests fixes for messy rows and columns.", "A table; What it is for", "Cleaning steps"],
  ["chart-ideas", "Chart Ideas", "Data", "chart", "Suggests the clearest chart for your data.", "Data; Question to answer", "Chart suggestions"],
  ["sql-helper", "SQL Helper", "Data", "file", "Writes a query from a plain description.", "Table names; What you want", "SQL query; Short explanation"],
];

const splitList = (text: string) =>
  text
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);

const BUILT_IN_SKILLS: readonly Skill[] = SKILL_ROWS.map(
  ([id, name, category, icon, description, inputs, outputs]) => ({
    category,
    description,
    icon,
    id,
    inputs: splitList(inputs),
    instructions: "",
    isCustom: false,
    name,
    outputs: splitList(outputs),
    steps: STEPS_BY_CATEGORY[category],
  })
);

function customToSkill(custom: CustomSkill): Skill {
  return {
    category: custom.category,
    description: custom.description,
    icon: "skills",
    id: custom.id,
    inputs: splitList(custom.inputs),
    instructions: custom.instructions,
    isCustom: true,
    name: custom.name,
    outputs: splitList(custom.expectedOutput),
    steps: STEPS_BY_CATEGORY[custom.category],
  };
}

/** Built-in skills followed by the person's own. */
export function getAllSkills(customSkills: readonly CustomSkill[]): Skill[] {
  return [...BUILT_IN_SKILLS, ...customSkills.map(customToSkill)];
}

export const isSkillEnabled = (skill: Pick<Skill, "id">, preferences: Pick<Preferences, "disabledSkills">) =>
  !preferences.disabledSkills.includes(skill.id);

/** The skills in `ids` that still exist and are switched on, in the order given. */
export function resolveActiveSkills(
  ids: readonly string[],
  preferences: Pick<Preferences, "customSkills" | "disabledSkills">
): Skill[] {
  const all = getAllSkills(preferences.customSkills);

  return ids
    .map((id) => all.find((skill) => skill.id === id))
    .filter((skill): skill is Skill => skill !== undefined && isSkillEnabled(skill, preferences));
}

/** Limits that apply to every skill. */
export const SKILL_LIMITATIONS =
  "Skills guide how a reply is written. They do not run code, call outside tools or change your files. Preview: no model is connected yet, so replies show the skills in use but not real results.";
