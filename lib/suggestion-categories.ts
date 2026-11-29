import type { IconName } from "@/components/icons/icon-paths";
import type { AppMode } from "@/lib/mode";

export type SuggestionCategory = {
  label: string;
  /** One short line under the label on the card. */
  description: string;
  icon: IconName;
  prompts: string[];
};

const ASK_CATEGORIES: SuggestionCategory[] = [
  {
    description: "Explain and teach",
    icon: "books",
    label: "Learn",
    prompts: [
      "Explain how the internet works in simple words",
      "Teach me the basics of a topic I name",
      "What should I know before starting a new hobby?",
      "Ask me questions to find out what I want to learn",
    ],
  },
  {
    description: "Compare and summarise",
    icon: "globe",
    label: "Research",
    prompts: [
      "Compare two options I name and list the pros and cons",
      "Summarise the main points of a topic",
      "What mistakes do people often make with a task I name?",
      "List good questions to ask before a big decision",
    ],
  },
  {
    description: "Drafts and edits",
    icon: "file",
    label: "Write",
    prompts: [
      "Draft a short email from my notes",
      "Rewrite a paragraph in a friendlier tone",
      "Proofread my text and list the changes",
      "Outline a short article on a topic I name",
    ],
  },
];

const CREATE_CATEGORIES: SuggestionCategory[] = [
  {
    description: "Summaries and checklists",
    icon: "file",
    label: "Documents",
    prompts: [
      "Create a one-page summary from my notes",
      "Write a checklist for a task I name",
      "Draft a short report with headings",
      "Make a simple weekly schedule",
    ],
  },
  {
    description: "Tables, diagrams, slides",
    icon: "blocks",
    label: "Files",
    prompts: [
      "Create a table from this list",
      "Make a simple diagram of a process",
      "Draft a short slide outline",
      "Turn my notes into a Markdown file",
    ],
  },
  {
    description: "Scripts and pages",
    icon: "brainCircuit",
    label: "Code",
    prompts: [
      "Write a small script that renames files",
      "Explain this code line by line",
      "Suggest tests for a function",
      "Draft a simple HTML page",
    ],
  },
];

/** Starter cards shown under the composer. Each opens a short list of prompts. Ask and Create have their own. */
export function getSuggestionCategories(mode: AppMode): SuggestionCategory[] {
  return mode === "create" ? CREATE_CATEGORIES : ASK_CATEGORIES;
}
