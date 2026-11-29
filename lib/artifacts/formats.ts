import type { ArtifactFamily, Tier } from "./family";

/** Every file format an artifact can be stored as or exported to. */

export type FormatDef = {
  id: string;
  label: string;
  family: ArtifactFamily;
  /** File extension without the dot. */
  ext: string;
  mime: string;
  /** Can the person edit it in Planwise? "source" means the text source only. */
  edit: "yes" | "source" | "no";
  /** A fixed file name, for files a tool looks for by exact name (Dockerfile, .gitignore). */
  fileName?: string;
  /** "export-only" formats cannot be opened back for editing. */
  exportKind: "yes" | "export-only";
  tier: Tier;
};

const format = (id: string, label: string, family: ArtifactFamily, ext: string, mime: string, edit: FormatDef["edit"], exportKind: FormatDef["exportKind"], tier: Tier): FormatDef => ({ edit, exportKind, ext, family, id, label, mime, tier });

const TEXT = "text/plain";

type TextOptions = { family?: ArtifactFamily; mime?: string; fileName?: string; tier?: Tier };

/** A plain-text format the person edits as source and saves as it is. */
const text = (id: string, label: string, ext: string, { family = "code", mime = TEXT, fileName, tier = "P1" }: TextOptions = {}): FormatDef => ({ edit: "yes", exportKind: "yes", ext, family, fileName, id, label, mime, tier });

export const FORMATS: readonly FormatDef[] = [
  format("md", "Markdown", "document", "md", "text/markdown", "yes", "yes", "P1"),
  format("txt", "Plain text", "document", "txt", TEXT, "yes", "yes", "P1"),
  format("pdf", "PDF", "document", "pdf", "application/pdf", "no", "yes", "P1"),
  format("docx", "Word (DOCX)", "document", "docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "no", "yes", "P1"),
  format("doc", "Word 97-2003 (DOC)", "document", "doc", "application/msword", "no", "export-only", "P3"),
  format("js", "JavaScript", "code", "js", "text/javascript", "yes", "yes", "P1"),
  format("jsx", "JSX", "code", "jsx", TEXT, "yes", "yes", "P1"),
  format("ts", "TypeScript", "code", "ts", TEXT, "yes", "yes", "P1"),
  format("tsx", "TSX", "code", "tsx", TEXT, "yes", "yes", "P1"),
  format("html", "HTML", "code", "html", "text/html", "yes", "yes", "P1"),
  format("css", "CSS", "code", "css", "text/css", "yes", "yes", "P1"),
  format("json", "JSON", "code", "json", "application/json", "yes", "yes", "P1"),
  format("xml", "XML", "code", "xml", "application/xml", "yes", "yes", "P2"),
  format("yaml", "YAML", "code", "yaml", "application/yaml", "yes", "yes", "P2"),
  format("sql", "SQL", "code", "sql", "application/sql", "yes", "yes", "P2"),
  format("py", "Python", "code", "py", "text/x-python", "yes", "yes", "P1"),
  format("csv", "CSV", "sheet", "csv", "text/csv", "yes", "yes", "P1"),
  format("xlsx", "Excel (XLSX)", "sheet", "xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "yes", "yes", "P1"),
  format("jsonl", "JSON Lines", "code", "jsonl", "application/jsonl", "yes", "yes", "P2"),
  format("xls", "Excel 97-2003 (XLS)", "sheet", "xls", "application/vnd.ms-excel", "no", "export-only", "P3"),
  format("pptx", "PowerPoint (PPTX)", "slides", "pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "yes", "yes", "P2"),
  format("pdf-slides", "PDF slides", "slides", "pdf", "application/pdf", "no", "yes", "P2"),
  format("ppt", "PowerPoint 97-2003 (PPT)", "slides", "ppt", "application/vnd.ms-powerpoint", "no", "export-only", "P3"),
  format("svg", "SVG", "image", "svg", "image/svg+xml", "source", "yes", "P1"),
  format("png", "PNG", "image", "png", "image/png", "no", "yes", "P1"),
  format("jpg", "JPG", "image", "jpg", "image/jpeg", "no", "yes", "P2"),
  format("webp", "WEBP", "image", "webp", "image/webp", "no", "yes", "P2"),
  format("mermaid", "Mermaid diagram", "diagram", "mmd", TEXT, "yes", "yes", "P1"),
  format("plantuml", "PlantUML", "diagram", "puml", TEXT, "yes", "yes", "P2"),
  format("drawio", "Draw.io XML", "diagram", "drawio", "application/xml", "yes", "yes", "P2"),
  format("zip", "ZIP", "package", "zip", "application/zip", "yes", "yes", "P1"),
  format("ics", "Calendar (ICS)", "code", "ics", "text/calendar", "yes", "yes", "P2"),
  format("toml", "TOML", "code", "toml", TEXT, "yes", "yes", "P2"),
  format("env", "ENV template", "code", "env.example", TEXT, "yes", "yes", "P2"),
  format("epub", "EPUB e-book", "document", "epub", "application/epub+zip", "no", "export-only", "P1"),
  text("mdx", "MDX", "mdx", { family: "document", mime: "text/markdown" }),
  text("scss", "SCSS", "scss", { mime: "text/x-scss" }),
  text("react-component", "React / Next.js component", "tsx"),
  text("vue", "Vue component", "vue"),
  text("svelte", "Svelte component", "svelte"),
  text("astro", "Astro component", "astro"),
  text("bash", "Bash / Shell script", "sh", { mime: "text/x-shellscript" }),
  text("ipynb", "Jupyter notebook", "ipynb", { mime: "application/x-ipynb+json" }),
  text("java", "Java", "java"),
  text("c", "C", "c"),
  text("cpp", "C++", "cpp"),
  text("csharp", "C#", "cs"),
  text("go", "Go", "go"),
  text("php", "PHP", "php"),
  text("rust", "Rust", "rs"),
  text("powershell", "PowerShell", "ps1"),
  text("ruby", "Ruby", "rb"),
  text("kotlin", "Kotlin", "kt"),
  text("swift", "Swift", "swift"),
  text("dart", "Dart", "dart"),
  text("graphql", "GraphQL", "graphql"),
  text("tsv", "TSV", "tsv", { family: "sheet", mime: "text/tab-separated-values" }),
  format("sqlite", "SQLite database", "code", "sqlite", "application/vnd.sqlite3", "no", "export-only", "P2"),
  text("html-slides", "HTML presentation (Reveal.js style)", "html", { family: "slides", mime: "text/html" }),
  text("md-slides", "Markdown presentation (Marp / Slidev style)", "md", { family: "slides", mime: "text/markdown" }),
  text("flowchart", "Flowchart", "mmd", { family: "diagram" }),
  text("architecture-diagram", "Architecture diagram", "mmd", { family: "diagram" }),
  text("sequence-diagram", "Sequence diagram", "mmd", { family: "diagram" }),
  text("uml-diagram", "UML diagram", "mmd", { family: "diagram" }),
  text("mindmap", "Mind map", "mmd", { family: "diagram" }),
  text("dependency-graph", "Dependency graph", "mmd", { family: "diagram" }),
  text("gantt", "Gantt chart", "mmd", { family: "diagram" }),
  text("d2", "D2 diagram", "d2", { family: "diagram" }),
  text("bpmn", "BPMN process", "bpmn", { family: "diagram", mime: "application/xml" }),
  text("interactive-html", "Interactive HTML page", "html", { mime: "text/html" }),
  text("react-app", "React application", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("js-app", "JavaScript / TypeScript application", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("interactive-dashboard", "Interactive dashboard", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("interactive-chart", "Interactive chart", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("interactive-table", "Interactive data table", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("pwa", "PWA project", "zip", { family: "web", mime: "application/zip", tier: "P2" }),
  text("package-json", "package.json", "json", { fileName: "package.json", mime: "application/json" }),
  text("gitignore", ".gitignore", "gitignore", { fileName: ".gitignore" }),
  text("requirements-txt", "requirements.txt", "txt", { fileName: "requirements.txt" }),
  text("tsconfig", "tsconfig.json", "json", { fileName: "tsconfig.json", mime: "application/json" }),
  text("dockerfile", "Dockerfile", "dockerfile", { fileName: "Dockerfile" }),
  text("docker-compose", "Docker Compose", "yaml", { fileName: "compose.yaml", mime: "application/yaml" }),
  text("github-actions", "GitHub Actions workflow", "yml", { fileName: "ci.yml", mime: "application/yaml" }),
  text("eslint-config", "ESLint config", "mjs", { fileName: "eslint.config.mjs", mime: "text/javascript" }),
  text("prettier-config", "Prettier config", "json", { fileName: ".prettierrc.json", mime: "application/json" }),
  text("vite-config", "Vite config", "ts", { fileName: "vite.config.ts" }),
  text("next-config", "Next.js config", "ts", { fileName: "next.config.ts" }),
  text("tailwind-config", "Tailwind config", "ts", { fileName: "tailwind.config.ts" }),
  text("prisma-schema", "Prisma schema", "prisma", { fileName: "schema.prisma" }),
  text("drizzle-schema", "Drizzle schema", "ts", { fileName: "schema.ts" }),
  text("pyproject", "pyproject.toml", "toml", { fileName: "pyproject.toml" }),
  text("editorconfig", ".editorconfig", "editorconfig", { fileName: ".editorconfig" }),
  text("npmrc", ".npmrc", "npmrc", { fileName: ".npmrc" }),
  text("nvmrc", ".nvmrc", "nvmrc", { fileName: ".nvmrc" }),
  text("cmake", "CMakeLists.txt", "txt", { fileName: "CMakeLists.txt" }),
  text("makefile", "Makefile", "mk", { fileName: "Makefile" }),
  text("procfile", "Procfile", "procfile", { fileName: "Procfile" }),
  text("robots-txt", "robots.txt", "txt", { fileName: "robots.txt" }),
  text("sitemap-xml", "sitemap.xml", "xml", { fileName: "sitemap.xml", mime: "application/xml" }),
  text("unit-tests", "Unit tests", "test.ts"),
  text("integration-tests", "Integration tests", "test.ts"),
  text("e2e-tests", "End-to-end tests (Playwright / Cypress)", "spec.ts"),
  text("postman", "Postman collection", "postman_collection.json", { mime: "application/json" }),
  text("tar", "TAR archive", "tar", { family: "package", mime: "application/x-tar" }),
  text("tar-gz", "TAR.GZ archive", "tar.gz", { family: "package", mime: "application/gzip" }),
];
