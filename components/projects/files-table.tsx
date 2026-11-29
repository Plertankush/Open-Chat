import { Icon } from "@/components/icons/icon";
import type { ProjectFile } from "@/lib/projects/types";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});

function FileRow({ file }: { file: ProjectFile }) {
  return (
    <tr className="border-t transition-colors hover:bg-accent/40">
      <td className="px-4 py-3">
        <span className="flex min-w-0 items-center gap-3">
          <Icon className="size-5 shrink-0" name="file" />
          <span className="truncate">{file.name}</span>
        </span>
      </td>
      <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
        {file.addedBy}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {DATE_FORMAT.format(new Date(file.addedAt))}
      </td>
    </tr>
  );
}

/** Table of files: name, who added it and when. */
export function FilesTable({ files }: { files: ProjectFile[] }) {
  if (files.length === 0) {
    return (
      <p className="raised-card rounded-xl px-4 py-8 text-center text-muted-foreground text-sm">
        No files here yet.
      </p>
    );
  }

  return (
    <div className="raised-card overflow-hidden rounded-xl">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-muted-foreground">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="hidden px-4 py-3 font-medium sm:table-cell">
              Added by
            </th>
            <th className="px-4 py-3 font-medium">Added</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <FileRow file={file} key={file.id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
