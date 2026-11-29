import type { Document } from "@/lib/db/schema";
import { toFileName } from "@/lib/download";

/** The file a download of this artifact produces: its name and contents. */
export function toArtifactFile(document: Pick<Document, "kind" | "title" | "content">): {
  filename: string;
  blob: Blob;
} {
  const name = toFileName(document.title);
  const content = document.content ?? "";

  switch (document.kind) {
    case "sheet":
      return { blob: new Blob([content], { type: "text/csv" }), filename: `${name}.csv` };
    case "code":
      return { blob: new Blob([content], { type: "text/plain" }), filename: `${name}.txt` };
    case "image": {
      const bytes = Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
      return { blob: new Blob([bytes], { type: "image/png" }), filename: `${name}.png` };
    }
    default:
      return { blob: new Blob([content], { type: "text/markdown" }), filename: `${name}.md` };
  }
}
