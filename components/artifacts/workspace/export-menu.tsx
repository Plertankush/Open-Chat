"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { buildExport, type ExportInput, type ExportTarget, exportTargets } from "@/lib/artifacts/export";
import { printHtml } from "@/lib/artifacts/export/browser";
import { downloadBlob } from "@/lib/download";

type ExportItemProps = { target: ExportTarget; onExport: (target: ExportTarget) => void };

function ExportItem({ target, onExport }: ExportItemProps) {
  const handleSelect = useCallback(() => onExport(target), [onExport, target]);

  return (
    <DropdownMenuItem onSelect={handleSelect}>
      <Icon name="download" />
      <span className="flex flex-col">
        <span>{target.label}</span>
        {target.ready ? null : <span className="text-muted-foreground text-xs">Not available yet</span>}
      </span>
    </DropdownMenuItem>
  );
}

/** Lists the exports this kind of artifact offers. An export that is not built yet says why when chosen. */
export function ExportMenu(input: ExportInput) {
  const targets = exportTargets(input.typeId, input.family);

  const handleExport = useCallback(
    async (target: ExportTarget) => {
      const outcome = await buildExport(input, target.id);
      if (outcome.kind === "file") {
        downloadBlob(outcome.filename, outcome.blob);
      } else if (outcome.kind === "print") {
        printHtml(outcome.html);
      } else {
        toast.info(outcome.reason);
      }
    },
    [input]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline">
          <Icon name="download" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {targets.map((target) => (
          <ExportItem key={target.id} onExport={handleExport} target={target} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
