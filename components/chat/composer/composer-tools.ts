import type { IconName } from "@/components/icons/icon-paths";

export type ComposerToolId = "search" | "research" | "think";

export type ComposerTool = {
  id: ComposerToolId;
  label: string;
  icon: IconName;
};

/** Choices in the composer's Tools menu. One can be active at a time. */
export const COMPOSER_TOOLS: readonly ComposerTool[] = [
  { icon: "globe", id: "search", label: "Search the web" },
  { icon: "microscope", id: "research", label: "Run deep research" },
  { icon: "brainCircuit", id: "think", label: "Think longer" },
];
