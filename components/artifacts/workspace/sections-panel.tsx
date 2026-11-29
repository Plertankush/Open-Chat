"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { FilterChips } from "@/components/shared/filter-chips";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { Button } from "@/components/ui/button";
import { AUDIENCES, buildRegenerationPrompt, REGENERATION_PRESETS, type RegenerationScope } from "@/lib/artifacts/regenerate";
import { parseSections, sameHeading } from "@/lib/artifacts/templates";

type LockRowProps = { heading: string; locked: boolean; onToggle: (heading: string, locked: boolean) => void };

function LockRow({ heading, locked, onToggle }: LockRowProps) {
  const handleChange = useCallback((checked: boolean) => onToggle(heading, checked), [heading, onToggle]);

  return (
    <li className="flex items-center justify-between gap-3">
      <span className="min-w-0 truncate text-sm">{heading}</span>
      <ToggleSwitch checked={locked} label={`Lock ${heading}`} onCheckedChange={handleChange} />
    </li>
  );
}

const WHOLE = "Whole document";
const INSTRUCTIONS = { ...REGENERATION_PRESETS, ...AUDIENCES } as const;
type InstructionName = keyof typeof INSTRUCTIONS;
const INSTRUCTION_NAMES = Object.keys(INSTRUCTIONS) as InstructionName[];

type SectionsPanelProps = {
  content: string;
  lockedSections: string[];
  onLockedChange: (headings: string[]) => void;
};

/** Locks sections so a regeneration cannot change them, and writes the regeneration request for the part you choose. */
export function SectionsPanel({ content, lockedSections, onLockedChange }: SectionsPanelProps) {
  const headings = useMemo(() => parseSections(content).map((section) => section.heading), [content]);
  const [scope, setScope] = useState(WHOLE);
  const [instruction, setInstruction] = useState<InstructionName>("shorter");
  const isLocked = useCallback((heading: string) => lockedSections.some((locked) => sameHeading(locked, heading)), [lockedSections]);

  const handleToggle = useCallback(
    (heading: string, locked: boolean) => {
      const others = lockedSections.filter((item) => !sameHeading(item, heading));
      onLockedChange(locked ? [...others, heading] : others);
    },
    [lockedSections, onLockedChange]
  );

  const handleCopy = useCallback(async () => {
    const target: RegenerationScope = scope === WHOLE ? { kind: "all" } : { heading: scope, kind: "section" };
    const prompt = buildRegenerationPrompt({ instruction: INSTRUCTIONS[instruction], scope: target }, content, { locked: lockedSections });
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success("Request copied. Paste it in a chat to regenerate.");
    } catch {
      toast.error("Could not copy. Your browser blocked clipboard access.");
    }
  }, [content, instruction, lockedSections, scope]);

  if (headings.length === 0) {
    return <p className="text-muted-foreground text-sm">This artifact has no sections to lock.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <h3 className="font-semibold text-sm">Locked sections</h3>
        <p className="text-muted-foreground text-xs">A locked section is kept exactly as written when anything is regenerated.</p>
        <ul className="flex flex-col gap-2">
          {headings.map((heading) => (
            <LockRow heading={heading} key={heading} locked={isLocked(heading)} onToggle={handleToggle} />
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="font-semibold text-sm">Regenerate</h3>
        <FilterChips onChange={setScope} options={[WHOLE, ...headings]} value={scope} />
        <FilterChips onChange={setInstruction} options={INSTRUCTION_NAMES} value={instruction} />
        <Button className="self-start" onClick={handleCopy} variant="outline">
          Copy request
        </Button>
      </section>
    </div>
  );
}
