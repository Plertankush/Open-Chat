import { factsToPrompt } from "@/lib/artifacts/facts";
import type { Cluster } from "@/lib/db/schema";
import type { ResponseLanguage, ResponseLength } from "@/lib/preferences";

/**
 * Placeholder assistant reply used until the Planwise planner is connected.
 * It echoes the user's idea inside a fixed planning outline so the chat UI can be built and tested.
 */

const MAX_IDEA_LENGTH = 120;

/** What a cluster shares with every chat inside it. */
type ClusterContext = Pick<Cluster, "name" | "instructions" | "memory"> & { facts?: Cluster["facts"] };

/** A skill the person picked for the message. */
export type ReplySkill = { name: string; description: string; instructions: string };

/** The lines that show which skills were in use and what each one was asked to do. */
function buildSkillLines(skills: readonly ReplySkill[]): string[] {
  return [
    `_Skills in use: ${skills.map((skill) => `**${skill.name}**`).join(", ")}._`,
    ...skills.flatMap((skill) => [
      "",
      `**${skill.name}:** ${skill.description}`,
      ...(skill.instructions.trim() ? [`Your instructions: ${skill.instructions.trim()}`] : []),
    ]),
    "",
  ];
}

/** The lines that show a reply used the cluster: its name, instructions and memory notes. */
function buildClusterLines(cluster: ClusterContext): string[] {
  const lines = [`_Working inside the cluster **${cluster.name}**._`];

  if (cluster.instructions.trim()) {
    lines.push("", `**Instructions I follow:** ${cluster.instructions.trim()}`);
  }
  if (cluster.memory.length > 0) {
    lines.push("", "**What I remember here:**", ...cluster.memory.map((note) => `- ${note}`));
  }

  const facts = factsToPrompt(cluster.facts ?? {});
  if (facts) {
    lines.push("", "**Project facts I keep consistent:**", facts);
  }

  return [...lines, ""];
}

/** The choices from Settings that shape a reply. */
export type ReplyOptions = {
  /** How long the answer is. Balanced when left out. */
  length?: ResponseLength;
  /** Language of the answer. Left out or "auto" follows the question. */
  language?: ResponseLanguage;
  /** Saved personal memories the reply may use. */
  memories?: readonly string[];
  /** Notes that the person edited an artifact by hand since the last message. */
  artifactNotes?: readonly string[];
};

const LANGUAGE_NAMES: Record<ResponseLanguage, string> = {
  auto: "the language of your question",
  de: "German",
  en: "English",
  es: "Spanish",
  fr: "French",
  hi: "Hindi",
};

/** How many bullets each section keeps for a given length. */
const BULLETS_PER_SECTION: Record<ResponseLength, number> = {
  balanced: 3,
  concise: 1,
  detailed: 4,
};

type Section = { title: string; bullets: readonly string[] };

const SECTIONS: readonly Section[] = [
  {
    bullets: [
      "Who it is for and the one problem it solves",
      "The must-have features for a first version",
      "What is out of scope for now",
      "How you will know the first version works",
    ],
    title: "1. Requirements",
  },
  {
    bullets: [
      "The main parts of the system and how they talk to each other",
      "Where data lives and who can see it",
      "What can start simple and grow later",
      "Which parts you build and which you buy",
    ],
    title: "2. Architecture",
  },
  {
    bullets: [
      "What could block launch, and how to find out early",
      "What depends on someone or something outside your control",
      "What gets expensive if it grows",
      "What users could misunderstand",
    ],
    title: "3. Risks",
  },
  {
    bullets: [
      "A first milestone small enough to finish, then what follows",
      "What to test with real people before building more",
      "What waits until the first version is proven",
      "Who owns each step",
    ],
    title: "4. Roadmap",
  },
];

/** The lines that show the reply knows the person changed an artifact by hand. */
function buildArtifactNoteLines(notes: readonly string[]): string[] {
  return ["_Starting from your edits to the artifact:_", ...notes.map((note) => `- ${note}`), ""];
}

/** The lines that show a reply used the person's saved memories. */
function buildMemoryLines(memories: readonly string[]): string[] {
  return ["_Using what I remember about you:_", ...memories.map((memory) => `- ${memory}`), ""];
}

export function buildMockReply(
  idea: string,
  cluster: ClusterContext | null = null,
  skills: readonly ReplySkill[] = [],
  { length = "balanced", language = "auto", memories = [], artifactNotes = [] }: ReplyOptions = {}
): string {
  const subject =
    idea.length > MAX_IDEA_LENGTH ? `${idea.slice(0, MAX_IDEA_LENGTH - 1)}…` : idea;
  const bulletCount = BULLETS_PER_SECTION[length];

  return [
    ...(cluster ? buildClusterLines(cluster) : []),
    ...(artifactNotes.length > 0 ? buildArtifactNoteLines(artifactNotes) : []),
    ...(memories.length > 0 ? buildMemoryLines(memories) : []),
    ...(skills.length > 0 ? buildSkillLines(skills) : []),
    ...(language === "auto" ? [] : [`_Answer language: ${LANGUAGE_NAMES[language]}._`, ""]),
    `Here is how I would start planning: **${subject || "your idea"}**`,
    "",
    ...SECTIONS.flatMap((section) => [
      `### ${section.title}`,
      ...section.bullets.slice(0, bulletCount).map((bullet) => `- ${bullet}`),
      "",
    ]),
    "_Preview reply. The Planwise planner is not connected yet._",
  ].join("\n");
}

/** Splits text into word-sized pieces (keeping spaces and line breaks) so it can be streamed. */
export function splitIntoStreamPieces(text: string): string[] {
  return text.match(/\S+\s*/g) ?? [text];
}
