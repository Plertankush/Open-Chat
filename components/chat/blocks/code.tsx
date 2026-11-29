"use client";

import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { CodeBlockContent } from "@/components/ai-elements/code-block";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useArtifacts } from "@/hooks/use-artifacts";
import { useLibrary } from "@/hooks/use-library";
import { toArtifactFile } from "@/lib/artifact-file";
import { diffLines } from "@/lib/chat-blocks/line-diff";
import { isSafeImage, isSafeLink } from "@/lib/chat-blocks/safe-url";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { downloadBlob, toFileName } from "@/lib/download";
import { formatFileSize } from "@/lib/format-file-size";
import { createZip } from "@/lib/zip";
import { cn } from "@/lib/utils";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";

type Language = Parameters<typeof CodeBlockContent>[0]["language"];

const EXTENSIONS: Record<string, string> = { css: "css", html: "html", javascript: "js", json: "json", python: "py", sql: "sql", typescript: "ts", tsx: "tsx", yaml: "yml" };

type CodeViewProps = { code: string; language?: string; filename?: string };

/** Highlighted code with its name, a copy button and a download button. */
function CodeView({ code, language, filename }: CodeViewProps) {
  const handleDownload = useCallback(() => {
    const name = filename ?? `${toFileName("code")}.${EXTENSIONS[language ?? ""] ?? "txt"}`;
    downloadBlob(name, new Blob([code], { type: "text/plain" }));
  }, [code, filename, language]);

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between gap-2 border-border border-b bg-muted/60 py-1 pr-1 pl-3 text-muted-foreground text-xs">
        <span className="truncate font-mono">{filename ?? language ?? "text"}</span>
        <div className="flex items-center">
          <CopyButton label="Copy code" text={code} />
          <Button aria-label="Download" onClick={handleDownload} size="icon-sm" type="button" variant="ghost">
            <Icon name="download" size={16} />
          </Button>
        </div>
      </div>
      <div className="max-h-96 overflow-auto text-sm">
        <CodeBlockContent code={code} language={(language ?? "text") as Language} />
      </div>
    </div>
  );
}

export function CodeBlockView({ block }: { block: BlockOf<"code-block"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <CodeView code={block.code} filename={block.filename} language={block.language} />
    </BlockFrame>
  );
}

export function TerminalBlockView({ block }: { block: BlockOf<"terminal-block"> }) {
  const commands = block.lines.filter((line) => line.kind === "command").map((line) => line.text).join("\n");
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
        <div className="flex items-center justify-between border-border border-b py-1 pr-1 pl-3 text-muted-foreground text-xs">
          <span className="font-mono">{block.cwd ?? "terminal"}</span>
          <CopyButton label="Copy commands" text={commands} />
        </div>
        <pre className="max-h-96 overflow-auto p-3 font-mono text-xs leading-relaxed">
          {block.lines.map((line, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: output lines can repeat, order is the identity
            <div className={cn("whitespace-pre-wrap break-words", line.kind === "error" && "tone-text")} data-tone={line.kind === "error" ? "danger" : undefined} key={index}>
              {line.kind === "command" ? <span className="select-none text-muted-foreground">$ </span> : null}
              {line.text}
            </div>
          ))}
        </pre>
      </div>
    </BlockFrame>
  );
}

type FileNodeData = { name: string; note?: string; children: readonly unknown[] };

function readNode(value: unknown): FileNodeData | null {
  if (typeof value !== "object" || value === null || !("name" in value) || typeof value.name !== "string") {
    return null;
  }
  return {
    children: "children" in value && Array.isArray(value.children) ? value.children : [],
    name: value.name,
    note: "note" in value && typeof value.note === "string" ? value.note : undefined,
  };
}

const MAX_TREE_DEPTH = 8;

function TreeNode({ node, depth }: { node: FileNodeData; depth: number }) {
  const children = depth < MAX_TREE_DEPTH ? node.children.map(readNode).filter((child): child is FileNodeData => child !== null) : [];
  const label = (
    <span className="inline-flex items-center gap-1.5">
      <Icon name={children.length > 0 || node.children.length > 0 ? "folder" : "file"} size={14} />
      <span className="font-mono">{node.name}</span>
      {node.note ? <span className="text-muted-foreground text-xs">{node.note}</span> : null}
    </span>
  );

  if (children.length === 0) {
    return <li className="py-0.5">{label}</li>;
  }
  return (
    <li className="py-0.5">
      <details open={depth < 2}>
        <summary className="cursor-pointer list-none">{label}</summary>
        <ul className="ml-2 border-border border-l pl-3">
          {children.map((child) => (
            <TreeNode depth={depth + 1} key={child.name} node={child} />
          ))}
        </ul>
      </details>
    </li>
  );
}

function treeToText(node: FileNodeData, prefix = ""): string[] {
  const kids = node.children.map(readNode).filter((child): child is FileNodeData => child !== null);
  return kids.flatMap((child, index) => {
    const last = index === kids.length - 1;
    return [`${prefix}${last ? "└── " : "├── "}${child.name}`, ...treeToText(child, `${prefix}${last ? "    " : "│   "}`)];
  });
}

export function FileTreeBlock({ block }: { block: BlockOf<"file-tree"> }) {
  const root = readNode(block.root);
  if (!root) {
    return null;
  }
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="relative rounded-xl border border-border p-3 text-sm">
        <div className="absolute top-1 right-1">
          <CopyButton label="Copy as text" text={[root.name, ...treeToText(root)].join("\n")} />
        </div>
        <ul>
          <TreeNode depth={0} node={root} />
        </ul>
      </div>
    </BlockFrame>
  );
}

export function DiffBlockView({ block }: { block: BlockOf<"diff-block"> }) {
  const lines = diffLines(block.before, block.after);
  const SIGN = { added: "+", removed: "−", same: " " } as const;
  const TONE = { added: "success", removed: "danger", same: undefined } as const;

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <pre className="max-h-96 overflow-auto rounded-xl border border-border py-2 font-mono text-xs leading-relaxed">
        {lines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: diff lines can repeat, order is the identity
          <div className={cn("flex gap-2 px-3", line.kind !== "same" && "tone-fill")} data-tone={TONE[line.kind]} key={index}>
            <span aria-hidden="true" className="w-3 shrink-0 select-none">
              {SIGN[line.kind]}
            </span>
            <span className="sr-only">{line.kind === "same" ? "Unchanged: " : `${line.kind === "added" ? "Added" : "Removed"}: `}</span>
            <span className="whitespace-pre-wrap break-words">{line.text}</span>
          </div>
        ))}
      </pre>
    </BlockFrame>
  );
}

type ImageData = { src: string; alt: string; caption?: string };

/** An image that opens larger when tapped. Addresses that are not safe show the alt text instead. */
function ZoomImage({ image }: { image: ImageData }) {
  const [open, setOpen] = useState(false);

  if (!isSafeImage(image.src)) {
    return <p className="rounded-lg border border-border border-dashed p-3 text-muted-foreground text-sm">Image not shown: {image.alt}</p>;
  }
  return (
    <figure className="flex flex-col gap-1">
      <button className="overflow-hidden rounded-xl border border-border" onClick={() => setOpen(true)} type="button">
        {/* biome-ignore lint/performance/noImgElement: remote or inline images of unknown size */}
        <img alt={image.alt} className="h-auto w-full object-cover" loading="lazy" src={image.src} />
      </button>
      {image.caption ? <figcaption className="text-muted-foreground text-xs">{image.caption}</figcaption> : null}
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent className="max-w-4xl">
          <DialogTitle className="sr-only">{image.alt}</DialogTitle>
          {/* biome-ignore lint/performance/noImgElement: same image shown larger */}
          <img alt={image.alt} className="max-h-[80vh] w-full object-contain" src={image.src} />
        </DialogContent>
      </Dialog>
    </figure>
  );
}

export function ImagePreviewBlock({ block }: { block: BlockOf<"image-preview"> }) {
  return (
    <BlockFrame title={block.title}>
      <ZoomImage image={block} />
    </BlockFrame>
  );
}

export function ImageGroupBlock({ block }: { block: BlockOf<"image-group"> }) {
  const carousel = block.layout === "carousel";
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className={cn(carousel ? "flex snap-x gap-3 overflow-x-auto" : "grid grid-cols-2 gap-3 sm:grid-cols-3")}>
        {block.images.map((image) => (
          <div className={cn(carousel && "w-64 shrink-0 snap-start")} key={image.src}>
            <ZoomImage image={image} />
          </div>
        ))}
      </div>
    </BlockFrame>
  );
}

function DownloadButton({ label, detail, onClick, disabled }: { label: string; detail: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <Button className="h-auto w-fit justify-start gap-3 py-2.5" disabled={disabled} onClick={onClick} type="button" variant="outline">
      <Icon name="download" size={18} />
      <span className="flex flex-col items-start text-left">
        <span>{label}</span>
        {detail ? <span className="font-normal text-muted-foreground text-xs">{detail}</span> : null}
      </span>
    </Button>
  );
}

const detailOf = (block: BlockOf<"download-link">) => [block.format, block.size].filter(Boolean).join(" · ");

function LibraryDownload({ block, fileId }: { block: BlockOf<"download-link">; fileId: string }) {
  const { items, download } = useLibrary();
  const item = items.find((entry) => entry.id === fileId);
  return <DownloadButton detail={item ? formatFileSize(item.size) : "This file is no longer in the Library"} disabled={!item} label={block.label} onClick={item ? () => download(item) : undefined} />;
}

function ArtifactDownload({ block, artifactId }: { block: BlockOf<"download-link">; artifactId: string }) {
  const { documents } = useArtifacts();
  const document = documents.find((entry) => entry.id === artifactId);
  const handleClick = useCallback(() => {
    if (document) {
      const file = toArtifactFile(document);
      downloadBlob(file.filename, file.blob);
    }
  }, [document]);
  return <DownloadButton detail={document ? detailOf(block) : "This artifact was deleted"} disabled={!document} label={block.label} onClick={handleClick} />;
}

export function DownloadLinkBlock({ block }: { block: BlockOf<"download-link"> }) {
  if (block.fileId) {
    return <LibraryDownload block={block} fileId={block.fileId} />;
  }
  if (block.artifactId) {
    return <ArtifactDownload artifactId={block.artifactId} block={block} />;
  }
  if (block.url && isSafeLink(block.url)) {
    return (
      <a className="w-fit" download href={block.url} rel="noopener noreferrer" target="_blank">
        <DownloadButton detail={detailOf(block)} label={block.label} />
      </a>
    );
  }
  return <DownloadButton detail="No file to download" disabled label={block.label} />;
}

export function FilePreviewBlock({ block }: { block: BlockOf<"file-preview"> }) {
  const { documents } = useArtifacts();
  const { items } = useLibrary();
  const document = block.artifactId ? documents.find((entry) => entry.id === block.artifactId) : undefined;
  const file = block.fileId ? items.find((entry) => entry.id === block.fileId) : undefined;

  if (document) {
    return (
      <BlockFrame caption={block.caption} title={block.title ?? document.title}>
        <CodeView code={(document.content ?? "").split("\n").slice(0, 40).join("\n")} language={document.kind === "code" ? undefined : "markdown"} />
      </BlockFrame>
    );
  }
  if (file) {
    return (
      <div className="raised-card flex items-center gap-3 rounded-xl p-3">
        {file.thumbnail && isSafeImage(file.thumbnail) ? (
          // biome-ignore lint/performance/noImgElement: small stored thumbnail
          <img alt="" className="size-14 rounded-lg object-cover" src={file.thumbnail} />
        ) : (
          <Icon name="file" size={28} />
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-muted-foreground text-xs">
            {formatFileSize(file.size)} · {file.mimeType || "file"}
          </p>
        </div>
      </div>
    );
  }
  return <p className="rounded-xl border border-border border-dashed p-3 text-muted-foreground text-sm">This file or artifact is no longer available.</p>;
}

export function CodeTabsBlock({ block }: { block: BlockOf<"code-tabs"> }) {
  const [active, setActive] = useState(0);
  const file = block.files[active] ?? block.files[0];

  const handleZip = useCallback(() => {
    downloadBlob(`${toFileName(block.title ?? "files")}.zip`, createZip(block.files.map((item) => ({ content: item.code, path: item.filename }))));
  }, [block.files, block.title]);

  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1 overflow-x-auto" role="tablist">
          {block.files.map((item, index) => (
            <button
              aria-selected={active === index}
              className={cn("shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs", active === index ? "bg-muted font-semibold" : "text-muted-foreground hover:bg-muted/50")}
              key={item.filename}
              onClick={() => setActive(index)}
              role="tab"
              type="button"
            >
              {item.filename}
            </button>
          ))}
        </div>
        <Button onClick={handleZip} size="xs" variant="outline">
          Download all
        </Button>
      </div>
      <CodeView code={file.code} filename={file.filename} language={file.language} />
    </BlockFrame>
  );
}

function JsonNode({ name, value, depth, open }: { name?: string; value: unknown; depth: number; open: number }) {
  const label = name === undefined ? null : <span className="text-muted-foreground">{name}: </span>;
  if (typeof value !== "object" || value === null) {
    return (
      <div className="py-px">
        {label}
        <span className={cn(typeof value === "string" && "text-brand")}>{JSON.stringify(value)}</span>
      </div>
    );
  }
  const entries = Array.isArray(value) ? value.map((item, index) => [String(index), item] as const) : Object.entries(value);
  return (
    <details className="py-px" open={depth < open}>
      <summary className="cursor-pointer">
        {label}
        <span className="text-muted-foreground">{Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}</span>
      </summary>
      <div className="ml-3 border-border border-l pl-3">
        {entries.map(([key, child]) => (
          <JsonNode depth={depth + 1} key={key} name={key} open={open} value={child} />
        ))}
      </div>
    </details>
  );
}

export function JsonViewerBlock({ block }: { block: BlockOf<"json-viewer"> }) {
  return (
    <BlockFrame caption={block.caption} title={block.title}>
      <div className="relative max-h-96 overflow-auto rounded-xl border border-border p-3 font-mono text-xs">
        <div className="absolute top-1 right-1">
          <CopyButton label="Copy JSON" text={JSON.stringify(block.data, null, 2) ?? ""} />
        </div>
        <JsonNode depth={0} open={block.expandDepth ?? 1} value={block.data} />
      </div>
    </BlockFrame>
  );
}
