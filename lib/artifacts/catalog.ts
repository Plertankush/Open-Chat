import { DOCUMENT_TYPES } from "./documents";
import { getType, type ArtifactTypeDef } from "./types";

/**
 * The twelve categories the person picks from, in order. This is the final list: duplicates were merged and
 * things that are features, not artifacts, were left out.
 */

export type Category = { id: string; label: string; ids: readonly string[] };

export const CATEGORIES: readonly Category[] = [
  { id: "documents", ids: ["pdf", "docx", "md", "txt", "doc", "mdx", "epub"], label: "Documents and writing" },
  { id: "web", ids: ["html", "css", "scss", "js", "ts", "jsx", "tsx", "react-component", "vue", "svelte", "astro", "svg"], label: "Web and frontend" },
  { id: "code", ids: ["py", "bash", "ipynb", "sql", "java", "c", "cpp", "csharp", "go", "php", "rust", "powershell", "ruby", "kotlin", "swift", "dart", "graphql"], label: "Programming and code" },
  { id: "data", ids: ["xlsx", "csv", "tsv", "xls", "jsonl", "sqlite"], label: "Spreadsheets and data" },
  { id: "slides", ids: ["pptx", "pdf-slides", "html-slides", "md-slides", "ppt"], label: "Presentations" },
  { id: "diagrams", ids: ["mermaid", "flowchart", "architecture-diagram", "er-diagram", "sequence-diagram", "uml-diagram", "mindmap", "dependency-graph", "gantt", "plantuml", "d2", "bpmn", "drawio"], label: "Diagrams and visual structures" },
  { id: "interactive", ids: ["interactive-html", "react-app", "js-app", "interactive-dashboard", "interactive-chart", "interactive-table", "pwa"], label: "Interactive and executable" },
  {
    id: "config",
    ids: ["json", "yaml", "package-json", "env", "gitignore", "requirements-txt", "tsconfig", "toml", "dockerfile", "docker-compose", "github-actions", "eslint-config", "prettier-config", "vite-config", "next-config", "tailwind-config", "prisma-schema", "drizzle-schema", "pyproject", "editorconfig", "npmrc", "nvmrc", "cmake", "makefile", "procfile", "robots-txt", "sitemap-xml", "zip", "tar", "tar-gz"],
    label: "Technical and configuration files",
  },
  { id: "api", ids: ["api-docs", "api-specification", "database-schema", "postman", "db-migration", "webhook-definitions"], label: "API and backend" },
  { id: "testing", ids: ["unit-tests", "integration-tests", "e2e-tests", "test-cases", "test-plan", "test-report"], label: "Testing and quality" },
  {
    id: "business",
    ids: ["prd", "technical-specification", "research-report", "market-research", "competitor-analysis", "product-roadmap", "project-plan", "meeting-notes", "decision-log", "brd", "srs", "business-plan", "financial-model", "pricing-strategy", "proposal", "swot-analysis", "user-stories", "use-cases"],
    label: "Business, product and research",
  },
  {
    id: "intelligence",
    ids: [
      "project-overview",
      "project-continuity-map",
      "decision-graph",
      "product-dependency-graph",
      "assumption-tracker",
      "evidence-map",
      "implementation-readiness",
      "idea-map",
      "opportunity-radar",
      "competitor-map",
      "feature-gap",
      "product-dna",
      "mvp-boundary",
      "architecture-risk-radar",
      "agent-timeline",
      "build-vs-buy",
      "product-evolution",
      "project-export-package",
      "project-snapshot",
      "agent-workflow",
      "agent-run-logs",
      "project-change-log",
    ],
    label: "Planwise intelligence",
  },
];

export const EXTRA_CATEGORY: Category = { id: "more", ids: [], label: "More documents" };

const CATEGORY_OF = new Map(CATEGORIES.flatMap((category) => category.ids.map((id) => [id, category.id] as const)));

/** The category an artifact type is listed under; types outside the twelve go under "More documents". */
export const categoryOf = (typeId: string): string => CATEGORY_OF.get(typeId) ?? EXTRA_CATEGORY.id;

/** Types the person can start from, grouped in category order. Document types outside the twelve go under "More documents". */
export function startableTypes(): { category: Category; types: ArtifactTypeDef[] }[] {
  const resolve = (ids: readonly string[]) => ids.map(getType).filter((type): type is ArtifactTypeDef => type !== undefined);
  const more = DOCUMENT_TYPES.map((type) => type.id).filter((id) => !CATEGORY_OF.has(id));
  return [...CATEGORIES.map((category) => ({ category, types: resolve(category.ids) })), { category: { ...EXTRA_CATEGORY, ids: more }, types: resolve(more) }];
}
