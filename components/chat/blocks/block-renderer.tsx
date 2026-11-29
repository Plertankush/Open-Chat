"use client";

import { Component, type ComponentType, type ReactNode } from "react";
import { MAX_NESTING, parseBlock, parseChild, type Segment } from "@/lib/chat-blocks/parse";
import type { Block } from "@/lib/chat-blocks/schema";
import { BlockFallback, BlockSkeleton } from "./core/block-fallback";
import { renderers } from "./registry";

type BoundaryProps = { raw: string; children: ReactNode };

/** Catches a block that throws while drawing, so one bad block never takes the reply down. */
class BlockBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <BlockFallback message="it could not be drawn" raw={this.props.raw} /> : this.props.children;
  }
}

function BlockBody({ block }: { block: Block }) {
  const Renderer = renderers[block.type] as ComponentType<{ block: Block }>;

  return (
    <BlockBoundary raw={JSON.stringify(block, null, 2)}>
      <Renderer block={block} />
    </BlockBoundary>
  );
}

/** A block written inside another block. It is checked here, on its own. */
export function ChildBlockView({ value, depth }: { value: unknown; depth: number }) {
  const raw = JSON.stringify(value) ?? "";

  if (depth > MAX_NESTING) {
    return <BlockFallback message="blocks are nested too deep" raw={raw} />;
  }

  const parsed = parseChild(value);
  return parsed.status === "ok" ? <BlockBody block={parsed.block} /> : <BlockFallback message={parsed.message} raw={raw} />;
}

/** One `planwise:<type>` block of a reply: skeleton while it streams, the block when it is valid, the fallback when it is not. */
export function BlockRenderer({ segment }: { segment: Extract<Segment, { kind: "block" }> }) {
  if (!segment.complete) {
    return <BlockSkeleton />;
  }

  const parsed = parseBlock(segment.blockType, segment.raw);
  return parsed.status === "ok" ? <BlockBody block={parsed.block} /> : <BlockFallback message={parsed.message} raw={segment.raw} />;
}
