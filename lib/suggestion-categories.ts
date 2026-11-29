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
    description: "Find ideas worth building",
    icon: "idea",
    label: "Discover",
    prompts: [
      "Find 10 SaaS opportunities for solo founders",
      "Suggest AI product ideas for a niche I can reach easily",
      "Which problems in an industry I name are still unsolved?",
      "I have no idea yet. Ask me questions and help me find one",
    ],
  },
  {
    description: "Market, rivals, gaps",
    icon: "globe",
    label: "Research",
    prompts: [
      "Research the market for my idea",
      "Compare the main competitors and their weaknesses",
      "What do customers complain about in existing solutions?",
      "Who is the target audience and where do they spend time?",
    ],
  },
  {
    description: "Demand, risks, revenue",
    icon: "checklist",
    label: "Validate",
    prompts: [
      "Is there real demand for my idea?",
      "Would customers pay for this, and how much?",
      "What are the biggest risks of this idea?",
      "Suggest a revenue model and pricing for my product",
    ],
  },
];

const PLAN_CATEGORIES: SuggestionCategory[] = [
  {
    description: "Scope, users, features",
    icon: "checklist",
    label: "Define",
    prompts: [
      "Turn my chosen idea into a product definition and requirements",
      "Who are the target users? Write personas",
      "Break my idea down into a complete feature list",
      "Ask me the questions you need before we plan",
    ],
  },
  {
    description: "Architecture, data, APIs",
    icon: "blueprint",
    label: "Design",
    prompts: [
      "Design the system architecture for my product",
      "Pick a tech stack for a small team and explain why",
      "Draft the database model and the main APIs",
      "What are the security and privacy risks, and how do we cover them?",
    ],
  },
  {
    description: "Roadmap, tasks, docs",
    icon: "flag",
    label: "Structure",
    prompts: [
      "Build a development roadmap with milestones",
      "Break the roadmap into tasks a developer can pick up",
      "Write the product documentation for my blueprint",
      "Review the whole blueprint and list what is still missing",
    ],
  },
];

/** Starter cards shown under the composer. Each opens a short list of prompts. Ask and Plan have their own. */
export function getSuggestionCategories(mode: AppMode): SuggestionCategory[] {
  return mode === "plan" ? PLAN_CATEGORIES : ASK_CATEGORIES;
}
