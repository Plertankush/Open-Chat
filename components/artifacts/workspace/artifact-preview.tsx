"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { MessageResponse } from "@/components/ai-elements/message";
import { FilterChips } from "@/components/shared/filter-chips";
import { buildPreview, type Preview, type PreviewInput, type ProjectFile } from "@/lib/artifacts/preview";
import type { Sheet } from "@/lib/artifacts/workbook";

const FRAME = "h-full min-h-[60dvh] w-full rounded-lg border bg-white";

function CodeView({ text }: { text: string }) {
  return (
    <pre className="max-h-[65dvh] overflow-auto rounded-lg bg-muted p-3 text-xs">
      <code>{text}</code>
    </pre>
  );
}

function SheetView({ sheets }: { sheets: Sheet[] }) {
  const names = useMemo(() => sheets.map((sheet) => sheet.name), [sheets]);
  const [selected, setSelected] = useState(names[0] ?? "");
  const rows = sheets.find((sheet) => sheet.name === selected)?.rows ?? [];

  return (
    <div className="flex flex-col gap-3">
      {names.length > 1 ? <FilterChips onChange={setSelected} options={names} value={selected} /> : null}
      <div className="max-h-[65dvh] overflow-auto rounded-lg border">
        <table className="w-full text-left text-xs">
          <tbody>
            {rows.map((cells, rowIndex) => (
              // Rows and cells have no id of their own: the position is the identity.
              // biome-ignore lint/suspicious/noArrayIndexKey: read-only preview
              <tr className={rowIndex === 0 ? "bg-muted font-medium" : "border-t"} key={rowIndex}>
                {cells.map((cell, cellIndex) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: read-only preview
                  <td className="whitespace-nowrap px-2 py-1.5" key={cellIndex}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilesView({ files }: { files: ProjectFile[] }) {
  const paths = useMemo(() => files.map((file) => file.path), [files]);
  const [selected, setSelected] = useState(paths[0] ?? "");
  const file = files.find((candidate) => candidate.path === selected) ?? files[0];

  return (
    <div className="flex flex-col gap-3">
      <FilterChips onChange={setSelected} options={paths} value={file?.path ?? ""} />
      <CodeView text={file?.content ?? ""} />
    </div>
  );
}

function PreviewBody({ preview, title }: { preview: Preview; title: string }) {
  switch (preview.kind) {
    case "page":
      return <iframe className={FRAME} sandbox={preview.scripts ? "allow-scripts" : ""} srcDoc={preview.html} title={title} />;
    case "sheet":
      return <SheetView sheets={preview.sheets} />;
    case "image":
      return <Image alt={title} className="mx-auto h-auto max-h-[65dvh] w-auto rounded-lg object-contain" height={600} src={preview.src} unoptimized width={800} />;
    case "diagram":
      return <MessageResponse>{`\`\`\`mermaid\n${preview.source}\n\`\`\``}</MessageResponse>;
    case "files":
      return <FilesView files={preview.files} />;
    case "code":
      return <CodeView text={preview.text} />;
  }
}

/** Draws the artifact the way it will export: documents and slides as the styled page, sheets as a table, the rest as image, diagram or code. */
export function ArtifactPreview(input: PreviewInput) {
  const { content, family, style, title, typeId, version } = input;
  const preview = useMemo(() => buildPreview({ content, family, style, title, typeId, version }), [content, family, style, title, typeId, version]);

  return <PreviewBody preview={preview} title={title} />;
}
