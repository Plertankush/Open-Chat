/**
 * Project facts: one small sheet per project (name, audience, stack, pricing, dates, terms) that every
 * generation reads, so all artifacts use the same names and numbers. The consistency check lists places where
 * an artifact states one of these facts differently.
 */

export const FACT_KEYS = ["Product name", "Audience", "Stack", "Pricing", "Launch date", "Terms"] as const;
export type FactKey = (typeof FACT_KEYS)[number];

/** The facts of one project. A fact left out is simply not known yet. */
export type ProjectFacts = Partial<Record<string, string>>;

/** The facts as lines for the model's instructions. */
export function factsToPrompt(facts: ProjectFacts): string {
  return Object.entries(facts)
    .filter(([, value]) => value && value.trim() !== "")
    .map(([key, value]) => `- ${key}: ${value}`)
    .join("\n");
}

export type Inconsistency = { artifactTitle: string; key: string; expected: string; found: string; line: string };

const normalise = (text: string) => text.toLowerCase().replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().replace(/[.;]$/, "");

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Looks for lines such as `Stack: Next.js` or `**Pricing:** $9` and reports those whose value differs from the fact.
 * It only compares lines that name the fact, so prose is never guessed at.
 */
export function checkConsistency(facts: ProjectFacts, artifacts: readonly { title: string; content: string }[]): Inconsistency[] {
  const found: Inconsistency[] = [];
  for (const [key, expected] of Object.entries(facts)) {
    if (!expected || expected.trim() === "") {
      continue;
    }
    const pattern = new RegExp(`^\\s*(?:[-*]\\s+)?\\**${escapeRegExp(key)}\\**\\s*[:\\uFF1A]\\s*\\**\\s*(.+?)\\s*$`, "i");
    for (const artifact of artifacts) {
      for (const line of artifact.content.split("\n")) {
        const match = pattern.exec(line);
        if (match && normalise(match[1]) !== normalise(expected) && !normalise(match[1]).startsWith("[")) {
          found.push({ artifactTitle: artifact.title, expected, found: match[1], key, line: line.trim() });
        }
      }
    }
  }
  return found;
}

/** Facts as typed in a form: trims every value and drops the empty ones, so only known facts are stored. */
export function normalizeFacts(draft: Readonly<Record<string, string>>): Record<string, string> {
  const facts: Record<string, string> = {};
  for (const [key, value] of Object.entries(draft)) {
    const cleanKey = key.trim();
    const cleanValue = value.trim();
    if (cleanKey && cleanValue) {
      facts[cleanKey] = cleanValue;
    }
  }
  return facts;
}
