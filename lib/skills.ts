import type { IconName } from "@/components/icons/icon-paths";
import type { CustomSkill, Preferences } from "@/lib/preferences";

export const SKILL_CATEGORIES = [
  "Research & Analysis",
  "Business & Strategy",
  "Product & Planning",
  "Design & UX",
  "Engineering & Development",
  "Testing & Quality",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** A kind of work Planwise can do, as shown on the Skills page and in the chat picker. */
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
  "Business & Strategy": [
    "Read your idea, customers and goals",
    "Compare the realistic options",
    "Pick the one that fits and explain why",
    "List the numbers and assumptions to check",
  ],
  "Design & UX": [
    "Read what the product must help people do",
    "Map the screens, states and flows",
    "Check clarity, consistency and access",
    "List the problems and the fixes",
  ],
  "Engineering & Development": [
    "Read the requirements and limits",
    "Break the system into parts",
    "Describe how the parts connect and what each owns",
    "List risks and open questions",
  ],
  Other: [
    "Read your request and your instructions",
    "Do the work the skill describes",
    "Return the result in the shape you asked for",
  ],
  "Product & Planning": [
    "Read the idea and the people it is for",
    "Turn it into clear, testable statements",
    "Order the work by value and effort",
    "Mark what is in and out of the first version",
  ],
  "Research & Analysis": [
    "Read your idea and what you already know",
    "Collect and compare what matters",
    "Separate facts from assumptions",
    "Summarise the findings and the questions left",
  ],
  "Testing & Quality": [
    "Read what is being built or changed",
    "Decide what could go wrong and how to check it",
    "Write the checks in order of importance",
    "Report the gaps and the fixes",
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
  ["idea-validation", "Idea Validation", "Research & Analysis", "idea", "Tests if an idea has a real problem, a real buyer and a way to win.", "Your idea; Who it is for", "Verdict; Strongest and weakest points; What to test first"],
  ["competitor-research", "Competitor Research", "Research & Analysis", "microscope", "Finds the competitors and shows where each one is strong or weak.", "Your idea or market", "Competitor table; Gaps you can use"],
  ["market-research", "Market Research", "Research & Analysis", "chart", "Sizes the market and shows how it is changing.", "Market or product area; Region", "Market summary; Trends; Open questions"],
  ["customer-research", "Customer Research", "Research & Analysis", "eye", "Describes who the customers are, what they struggle with and how they decide.", "Target customer; What they do today", "Customer profiles; Pain points; Interview questions"],
  ["industry-analysis", "Industry Analysis", "Research & Analysis", "layers", "Explains how an industry works: players, rules, costs and risks.", "Industry name", "Industry map; Key forces; Risks"],
  ["opportunity-discovery", "Opportunity Discovery", "Research & Analysis", "search", "Finds gaps and unmet needs worth building for.", "A topic or audience", "Ranked opportunities; Why each one matters"],
  ["risk-review", "Risk Review", "Research & Analysis", "shield", "Lists what can go wrong in the plan and how to reduce each risk.", "Your plan or idea", "Risk list; Likelihood and impact; Ways to reduce each risk"],
  ["business-model-design", "Business Model Design", "Business & Strategy", "blocks", "Shapes who pays, for what, and how the business earns.", "Idea; Customers", "Business model outline; Revenue streams; Costs"],
  ["pricing-strategy", "Pricing Strategy", "Business & Strategy", "list", "Compares pricing options and proposes plans and prices.", "Product; Customers; Costs", "Pricing options; Suggested plans; Assumptions"],
  ["go-to-market", "Go-to-Market Strategy", "Business & Strategy", "flag", "Plans how the first customers will find and choose the product.", "Product; Target customer", "Launch plan; Channels; First milestones"],
  ["revenue-analysis", "Revenue Analysis", "Business & Strategy", "chart", "Models how revenue could grow and what drives it.", "Prices; Customer estimates", "Revenue scenarios; Key drivers; Assumptions to check"],
  ["business-planning", "Business Planning", "Business & Strategy", "books", "Pulls the idea, market and money into one plan.", "Idea; Goals", "Plan outline; Milestones; Resources needed"],
  ["requirements-writing", "Requirements Writing", "Product & Planning", "checklist", "Turns an idea into clear, testable requirements.", "Your idea; Users", "Requirement list; Out-of-scope list"],
  ["prd-writer", "Product Specification", "Product & Planning", "file", "Writes a product requirements document from your answers.", "Idea; Requirements", "Product requirements document"],
  ["ux-flow-planning", "User Journey Design", "Product & Planning", "shapes", "Maps the steps a person takes from first visit to goal.", "User type; Goal", "Journey map; Pain points; Moments that matter"],
  ["feature-prioritization", "Feature Prioritization", "Product & Planning", "list", "Ranks features by value, effort and risk.", "Feature list; Goals", "Ranked list; What goes in the first version"],
  ["roadmap-builder", "Roadmap Planning", "Product & Planning", "map", "Orders the work into an MVP and the releases after it.", "Features; Team size or time", "MVP scope; Release plan"],
  ["ui-ux-analysis", "UI/UX Analysis", "Design & UX", "palette", "Reviews a design idea for clarity, consistency and ease of use.", "Screens or a description", "Findings; Fixes in order of importance"],
  ["design-system-planning", "Design System Planning", "Design & UX", "layers", "Plans colours, type, spacing and components so the product stays consistent.", "Brand direction; Platforms", "Token list; Component list; Rules"],
  ["wireframe-planning", "Wireframe Planning", "Design & UX", "dashboard", "Lists the screens and what each one contains.", "Features; User flow", "Screen list; Layout notes per screen"],
  ["accessibility-review", "Accessibility Review", "Design & UX", "eye", "Checks the plan against common accessibility needs.", "Screens or a description", "Issues by severity; Fixes"],
  ["architecture-design", "Architecture Design", "Engineering & Development", "blueprint", "Describes the main parts of the system and how they talk to each other.", "Requirements; Limits", "Architecture outline; Data flow; Decisions and trade-offs"],
  ["database-design", "Database Design", "Engineering & Development", "database", "Plans the data: tables, fields and how they relate.", "Features; Data you handle", "Entity list; Relationships; Notes on access"],
  ["api-design", "API Design", "Engineering & Development", "code", "Plans the endpoints, inputs and outputs of an interface.", "Features; Clients", "Endpoint list; Request and response shapes"],
  ["code-planning", "Code Planning", "Engineering & Development", "brainCircuit", "Plans how to structure the code before anyone writes it.", "Architecture; Stack", "Folder and module plan; Build order"],
  ["implementation-planning", "Technical Implementation Planning", "Engineering & Development", "checklist", "Breaks the build into tasks in a sensible order.", "Architecture; Team", "Task list; Order and dependencies"],
  ["code-review", "Code Review", "Testing & Quality", "code", "Reviews code you paste for bugs, clarity and structure.", "The code; What it should do", "Findings by severity; Suggested changes"],
  ["qa-planning", "QA Planning", "Testing & Quality", "check", "Plans what to test, how, and when.", "Features; Risks", "Test plan; Coverage by area"],
  ["test-case-generation", "Test Case Generation", "Testing & Quality", "checklist", "Writes test cases from requirements.", "Requirements", "Test cases with expected results"],
  ["security-review", "Security Review", "Testing & Quality", "lock", "Looks for security weaknesses in the plan or design.", "Architecture or plan", "Weaknesses by severity; Fixes"],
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

/** Limits that apply to every skill. Planwise plans and analyses; it does not run code or outside tools. */
export const SKILL_LIMITATIONS =
  "Skills guide the planning work only. They do not write or run code, call outside tools or change your systems. Preview: the planner is not connected yet, so replies show the skills in use but not real analysis.";
