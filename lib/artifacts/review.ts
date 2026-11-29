import { findIds } from "./links";
import { looksLikeSecret } from "./secrets";
import { completeness, isEmptyBody, parseSections, sameHeading } from "./templates";
import { getType } from "./types";

/**
 * The review pass: a report of gaps, in a fixed order. It never changes the document by itself.
 */

export const REVIEW_ORDER = ["missing-sections", "acceptance", "sources", "numbers", "terms", "open-questions", "secrets"] as const;
export type ReviewKind = (typeof REVIEW_ORDER)[number];

export type Finding = { kind: ReviewKind; message: string; where?: string };

export const REVIEW_TITLE: Record<ReviewKind, string> = {
  acceptance: "Requirements without acceptance criteria",
  "missing-sections": "Missing or empty sections",
  numbers: "Numbers that do not add up",
  "open-questions": "Open questions still blocking",
  secrets: "Secrets in the text",
  sources: "Claims without sources",
  terms: "Terms never explained",
};

const ACCEPTANCE = /accept|given\b.+\bwhen\b|done when|verified by/i;
const CLAIM = /(\d[\d,.]*\s?%|[$€£₹]\s?\d|\b\d[\d,.]*\s?(?:million|billion|crore|lakh|users|customers)\b)/i;
const LINK = /https?:\/\/\S+/;
const COMMON_ACRONYMS = new Set(["API", "URL", "HTTP", "HTTPS", "JSON", "CSV", "SQL", "HTML", "CSS", "PDF", "REQ", "TASK", "NFR", "FAQ", "UI", "UX", "CRUD", "REST", "XML", "YAML", "TODO", "USD", "EUR", "INR", "GDPR", "WCAG", "MVP", "ROI", "KPI", "OKR", "SOP", "PRD", "BRD", "SRS", "SWOT", "RACI", "ADR", "CAC", "LTV", "MRR", "ARR", "SaaS", "STRIDE", "AGENTS"]);

function acceptanceFindings(markdown: string): Finding[] {
  const lines = markdown.split("\n");
  const findings: Finding[] = [];
  lines.forEach((line, index) => {
    const [first] = findIds(line);
    if (!first || !/^(REQ|US|NFR)-/.test(first) || !new RegExp(`^[\\s|*#>-]*${first}\\b`).test(line)) {
      return;
    }
    const following: string[] = [];
    for (let next = index + 1; next < lines.length && next <= index + 4 && findIds(lines[next]).length === 0 && !lines[next].startsWith("#"); next += 1) {
      following.push(lines[next]);
    }
    if (!ACCEPTANCE.test([line, ...following].join(" "))) {
      findings.push({ kind: "acceptance", message: `${first} has no acceptance criteria.`, where: first });
    }
  });
  return findings;
}

function sourceFindings(markdown: string, typeId: string): Finding[] {
  if (!getType(typeId)?.cited) {
    return [];
  }
  return parseSections(markdown)
    .filter((section) => !isEmptyBody(section.body) && CLAIM.test(section.body) && !LINK.test(section.body) && !/unverified/i.test(section.body))
    .map((section): Finding => ({ kind: "sources", message: `"${section.heading}" has figures but no source and no "Unverified" mark.`, where: section.heading }));
}

const toNumber = (cell: string): number | null => {
  const cleaned = cell.replace(/[$€£₹,\s]/g, "").replace(/%$/, "");
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : null;
};

function numberFindings(markdown: string): Finding[] {
  const findings: Finding[] = [];
  let group: string[][] = [];
  const check = () => {
    const totalIndex = group.findIndex((cells) => /^\**total/i.test(cells[0] ?? ""));
    if (totalIndex > 1) {
      const total = group[totalIndex];
      for (let column = 1; column < total.length; column += 1) {
        const expected = toNumber(total[column]);
        const parts = group.slice(1, totalIndex).map((cells) => toNumber(cells[column] ?? ""));
        if (expected !== null && parts.every((value) => value !== null)) {
          const sum = (parts as number[]).reduce((a, b) => a + b, 0);
          if (Math.abs(sum - expected) > 0.01) {
            findings.push({ kind: "numbers", message: `The total in column ${column + 1} says ${expected} but the rows add up to ${Math.round(sum * 100) / 100}.`, where: total[0] });
          }
        }
      }
    }
    group = [];
  };
  for (const line of markdown.split("\n")) {
    if (!line.trim().startsWith("|")) {
      check();
      continue;
    }
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    if (!cells.every((cell) => /^:?-+:?$/.test(cell))) {
      group.push(cells);
    }
  }
  check();
  return findings;
}

function termFindings(markdown: string): Finding[] {
  const body = markdown.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
  const counts = new Map<string, number>();
  for (const match of body.matchAll(/\b[A-Z]{3,6}\b/g)) {
    counts.set(match[0], (counts.get(match[0]) ?? 0) + 1);
  }
  return [...counts]
    .filter(([term, count]) => count >= 2 && !COMMON_ACRONYMS.has(term) && !new RegExp(`\\(${term}\\)|${term}\\s*\\(|${term}\\s+(?:is|means|stands for)|\\*\\*${term}\\*\\*\\s*[:\\u2013-]`).test(body))
    .map(([term]): Finding => ({ kind: "terms", message: `"${term}" is used ${counts.get(term)} times and never explained.`, where: term }));
}

function openQuestionFindings(markdown: string): Finding[] {
  const section = parseSections(markdown).find((candidate) => sameHeading(candidate.heading, "Open questions"));
  if (!section) {
    return [];
  }
  return section.body
    .split("\n")
    .filter((line) => /^\s*(?:[-*]|\d+[.)])\s+/.test(line) && !/~~|\[x\]|resolved|answered/i.test(line))
    .map((line): Finding => ({ kind: "open-questions", message: line.replace(/^\s*(?:[-*]|\d+[.)])\s+/, "").trim(), where: section.heading }));
}

function secretFindings(markdown: string): Finding[] {
  return markdown
    .split("\n")
    .map((line, index) => ({ index, line }))
    .filter(({ line }) => looksLikeSecret(line))
    .map(({ index }): Finding => ({ kind: "secrets", message: "This line contains something that looks like a real key or token. Remove it.", where: `line ${index + 1}` }));
}

/** The review report for a document: findings grouped in the fixed order. */
export function reviewArtifact(markdown: string, typeId: string): Finding[] {
  const gaps = completeness(markdown, typeId);
  const sections: Finding[] = [...gaps.missing.map((heading): Finding => ({ kind: "missing-sections", message: `"${heading}" is missing.`, where: heading })), ...gaps.empty.map((heading): Finding => ({ kind: "missing-sections", message: `"${heading}" is empty.`, where: heading }))];
  const all = [...sections, ...acceptanceFindings(markdown), ...sourceFindings(markdown, typeId), ...numberFindings(markdown), ...termFindings(markdown), ...openQuestionFindings(markdown), ...secretFindings(markdown)];
  return REVIEW_ORDER.flatMap((kind) => all.filter((finding) => finding.kind === kind));
}
