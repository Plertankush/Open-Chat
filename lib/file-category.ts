export const FILE_CATEGORIES = [
  "Images",
  "Documents",
  "PDFs",
  "Spreadsheets",
  "Code",
  "Other",
] as const;
export type FileCategory = (typeof FILE_CATEGORIES)[number];

const EXTENSIONS: Record<Exclude<FileCategory, "Other">, readonly string[]> = {
  Code: ["js", "jsx", "ts", "tsx", "py", "json", "html", "css", "sql", "sh", "java", "go", "rs", "yml", "yaml", "xml"],
  Documents: ["doc", "docx", "txt", "md", "rtf", "odt"],
  Images: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"],
  PDFs: ["pdf"],
  Spreadsheets: ["xls", "xlsx", "csv", "tsv", "ods"],
};

/** Sorts a file into a Library category from its type, or from its extension when the type is empty. */
export function getFileCategory(name: string, mimeType: string): FileCategory {
  if (mimeType.startsWith("image/")) {
    return "Images";
  }

  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  const match = (Object.keys(EXTENSIONS) as (keyof typeof EXTENSIONS)[]).find((category) =>
    EXTENSIONS[category].includes(extension)
  );

  return match ?? "Other";
}
