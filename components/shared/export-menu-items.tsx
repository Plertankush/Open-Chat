"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { EXPORT_FORMATS, type ExportFormat } from "@/lib/export-content";

type ExportItemProps = {
  format: ExportFormat;
  label: string;
  onExport: (format: ExportFormat) => void;
};

function ExportItem({ format, label, onExport }: ExportItemProps) {
  const handleSelect = useCallback(() => onExport(format), [format, onExport]);

  return (
    <DropdownMenuItem onSelect={handleSelect}>
      <Icon name="download" />
      <span>{label}</span>
    </DropdownMenuItem>
  );
}

/** The "Export as PDF / Text / Markdown" rows of a dropdown menu. */
export function ExportMenuItems({ onExport }: { onExport: (format: ExportFormat) => void }) {
  return EXPORT_FORMATS.map(({ format, label }) => (
    <ExportItem format={format} key={format} label={label} onExport={onExport} />
  ));
}
