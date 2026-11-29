"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { analyzeGraph } from "@/lib/chat-blocks/graph";
import type { BlockOf } from "@/lib/chat-blocks/schema";
import { architectureToMermaid, classToMermaid, dependencyToMermaid, erToMermaid, flowchartToMermaid, sequenceToMermaid, stateToMermaid, swimlaneToMermaid } from "@/lib/chat-blocks/to-mermaid";
import { MessageResponse } from "../../ai-elements/message";
import { BlockFrame } from "./core/block-frame";
import { CopyButton } from "./core/copy-button";

type MermaidProps = { source: string; title?: string; caption?: string; children?: React.ReactNode };

/** A Mermaid diagram drawn by the Markdown renderer's Mermaid support, with its source behind a toggle. */
function MermaidView({ source, title, caption, children }: MermaidProps) {
  const [showSource, setShowSource] = useState(false);

  return (
    <BlockFrame caption={caption} card title={title}>
      {children}
      <MessageResponse>{`\`\`\`mermaid\n${source}\n\`\`\``}</MessageResponse>
      <div className="flex items-center justify-end gap-1">
        <Button onClick={() => setShowSource(!showSource)} size="xs" variant="ghost">
          {showSource ? "Hide source" : "Show source"}
        </Button>
        <CopyButton label="Copy source" text={source} />
      </div>
      {showSource ? <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs">{source}</pre> : null}
    </BlockFrame>
  );
}

export function MermaidDiagramBlock({ block }: { block: BlockOf<"mermaid-diagram"> }) {
  return <MermaidView caption={block.caption} source={block.source} title={block.title} />;
}

export function FlowchartBlock({ block }: { block: BlockOf<"flowchart"> }) {
  return <MermaidView caption={block.caption} source={flowchartToMermaid(block)} title={block.title} />;
}

export function ArchitectureDiagramBlock({ block }: { block: BlockOf<"architecture-diagram"> }) {
  return <MermaidView caption={block.caption} source={architectureToMermaid(block)} title={block.title} />;
}

export function ErDiagramBlock({ block }: { block: BlockOf<"er-diagram"> }) {
  return <MermaidView caption={block.caption} source={erToMermaid(block)} title={block.title} />;
}

export function SequenceDiagramBlock({ block }: { block: BlockOf<"sequence-diagram"> }) {
  return <MermaidView caption={block.caption} source={sequenceToMermaid(block)} title={block.title} />;
}

export function StateDiagramBlock({ block }: { block: BlockOf<"state-diagram"> }) {
  return <MermaidView caption={block.caption} source={stateToMermaid(block)} title={block.title} />;
}

export function ClassDiagramBlock({ block }: { block: BlockOf<"class-diagram"> }) {
  return <MermaidView caption={block.caption} source={classToMermaid(block)} title={block.title} />;
}

export function SwimlaneBlock({ block }: { block: BlockOf<"swimlane"> }) {
  return <MermaidView caption={block.caption} source={swimlaneToMermaid(block)} title={block.title} />;
}

export function DependencyGraphBlock({ block }: { block: BlockOf<"dependency-graph"> }) {
  const analysis = analyzeGraph(block.nodes.map((node) => node.id), block.edges);
  const label = (id: string) => block.nodes.find((node) => node.id === id)?.label ?? id;

  return (
    <MermaidView caption={block.caption} source={dependencyToMermaid(block, analysis.criticalPath)} title={block.title}>
      {analysis.cycle ? (
        <p className="tone-bar tone-fill rounded-r-lg p-2.5 text-sm" data-tone="danger" role="alert">
          <span className="font-semibold">Circular dependency: </span>
          {analysis.cycle.map(label).join(" → ")}
        </p>
      ) : (
        <p className="text-muted-foreground text-xs">Critical path (orange): {analysis.criticalPath.map(label).join(" → ")}</p>
      )}
    </MermaidView>
  );
}

type Branch = { label: string; children: readonly unknown[] };

function readBranch(value: unknown): Branch | null {
  if (typeof value !== "object" || value === null || !("label" in value) || typeof value.label !== "string") {
    return null;
  }
  return { children: "children" in value && Array.isArray(value.children) ? value.children : [], label: value.label };
}

function BranchList({ items, depth }: { items: readonly unknown[]; depth: number }) {
  const branches = items.map(readBranch).filter((branch): branch is Branch => branch !== null);
  return (
    <ul className="ml-3 border-border border-l pl-3">
      {branches.map((branch) => (
        <li className="py-0.5" key={branch.label}>
          {branch.children.length > 0 && depth < 6 ? (
            <details open={depth < 2}>
              <summary className="cursor-pointer">{branch.label}</summary>
              <BranchList depth={depth + 1} items={branch.children} />
            </details>
          ) : (
            branch.label
          )}
        </li>
      ))}
    </ul>
  );
}

/** A mind map drawn as a collapsible outline: it reads the same on a phone and on a wide screen. */
export function MindmapBlock({ block }: { block: BlockOf<"mindmap"> }) {
  return (
    <BlockFrame caption={block.caption} card title={block.title}>
      <p className="font-semibold">{block.root}</p>
      <BranchList depth={0} items={block.branches} />
    </BlockFrame>
  );
}
