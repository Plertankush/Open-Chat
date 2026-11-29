"use client";

import { format } from "date-fns";
import { useCallback, useState } from "react";
import { NameDialog } from "@/components/shared/name-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ArtifactVersion, summariseChange } from "@/lib/artifacts/version";

const SOURCE_LABEL = { ai: "Planwise", restore: "Restore", user: "You" } as const;

type VersionRowProps = {
  version: ArtifactVersion;
  /** The version before this one, to describe what changed. Undefined for the first, or when the text cannot be compared. */
  previous: ArtifactVersion | undefined;
  isCurrent: boolean;
  onRestore: (version: number) => void;
  onName: (version: ArtifactVersion) => void;
};

function VersionRow({ version, previous, isCurrent, onRestore, onName }: VersionRowProps) {
  const handleRestore = useCallback(() => onRestore(version.version), [onRestore, version.version]);
  const handleName = useCallback(() => onName(version), [onName, version]);
  const change = previous ? summariseChange(previous.content, version.content).text : "First version";

  return (
    <li className="flex flex-col gap-2 rounded-xl border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-sm">v{version.version}</span>
        <Badge variant="outline">{SOURCE_LABEL[version.source]}</Badge>
        {isCurrent ? <Badge>Current</Badge> : null}
        <span className="ml-auto text-muted-foreground text-xs">{format(new Date(version.updatedAt), "d MMM, HH:mm")}</span>
      </div>
      {version.label ? <p className="font-medium text-sm">{version.label}</p> : null}
      {version.prompt ? <p className="line-clamp-2 text-muted-foreground text-xs">“{version.prompt}”</p> : null}
      <p className="text-muted-foreground text-xs">{change}</p>
      <div className="flex gap-2">
        <Button onClick={handleName} size="xs" variant="outline">
          {version.label ? "Rename" : "Name"}
        </Button>
        {isCurrent ? null : (
          <Button onClick={handleRestore} size="xs" variant="outline">
            Restore
          </Button>
        )}
      </div>
    </li>
  );
}

type HistoryPanelProps = {
  versions: ArtifactVersion[];
  /** False for a raster image, whose text is not worth comparing. */
  comparable: boolean;
  onRestore: (version: number) => void;
  onName: (version: ArtifactVersion, label: string) => void;
};

/** Every version, newest first. Restoring adds a new version with the old text; nothing is ever deleted. */
export function HistoryPanel({ versions, comparable, onRestore, onName }: HistoryPanelProps) {
  const [naming, setNaming] = useState<ArtifactVersion | null>(null);
  const newestFirst = [...versions].reverse();

  const handleNameOpen = useCallback((version: ArtifactVersion) => setNaming(version), []);
  const handleNameChange = useCallback((open: boolean) => (open ? undefined : setNaming(null)), []);
  const handleNameSubmit = useCallback(
    (label: string) => {
      if (naming) {
        onName(naming, label);
      }
      setNaming(null);
    },
    [naming, onName]
  );

  return (
    <>
      <ul className="flex flex-col gap-2">
        {newestFirst.map((version, index) => (
          <VersionRow
            isCurrent={index === 0}
            key={version.version}
            onName={handleNameOpen}
            onRestore={onRestore}
            previous={comparable ? newestFirst[index + 1] : undefined}
            version={version}
          />
        ))}
      </ul>
      <NameDialog initialName={naming?.label ?? ""} label="Version name" onOpenChange={handleNameChange} onSubmit={handleNameSubmit} open={naming !== null} submitLabel="Save" title="Name this version" />
    </>
  );
}
