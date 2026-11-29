"use client";

import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useCallback, useMemo, useState } from "react";
import { FilterChips } from "@/components/shared/filter-chips";
import { SectionPage } from "@/components/shared/section-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateArtifact } from "@/hooks/use-create-artifact";
import { startableTypes } from "@/lib/artifacts/catalog";
import { artifactPath } from "@/lib/artifacts/paths";
import { type ArtifactTypeDef, FAMILY_LABEL } from "@/lib/artifacts/types";
import { cn } from "@/lib/utils";

const ALL = "All";

/** One line under a type: its sections for a document, its kind for a plain file type. */
function describeType(type: ArtifactTypeDef): string {
  return type.sections.length > 0 ? `${type.sections.length} sections` : FAMILY_LABEL[type.family];
}

type TypeCardProps = { type: ArtifactTypeDef; categoryLabel?: string; selected: boolean; onSelect: (id: string) => void };

function TypeCard({ type, categoryLabel, selected, onSelect }: TypeCardProps) {
  const handleClick = useCallback(() => onSelect(type.id), [onSelect, type.id]);

  return (
    <li>
      <button
        aria-pressed={selected}
        className={cn(
          "flex w-full flex-col gap-0.5 rounded-xl border px-4 py-3 text-left transition-colors",
          selected ? "border-foreground bg-accent" : "hover:bg-accent"
        )}
        onClick={handleClick}
        type="button"
      >
        <span className="break-words font-medium text-sm">{type.label}</span>
        <span className="text-muted-foreground text-xs">{categoryLabel ? `${categoryLabel} · ${describeType(type)}` : describeType(type)}</span>
      </button>
    </li>
  );
}

/** Start an artifact on its own page: search or pick a category, choose a type, name it. It opens with its outline or starter content. */
export function NewArtifactPage() {
  const router = useRouter();
  const createArtifact = useCreateArtifact();
  const groups = useMemo(() => startableTypes().filter((group) => group.types.length > 0), []);
  const categories = useMemo(() => [ALL, ...groups.map((group) => group.category.label)], [groups]);
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [typeId, setTypeId] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const entries = useMemo(() => {
    const text = query.trim().toLowerCase();
    return groups
      .filter((group) => category === ALL || group.category.label === category)
      .flatMap((group) => group.types.map((type) => ({ categoryLabel: group.category.label, type })))
      .filter(({ type }) => !text || type.label.toLowerCase().includes(text));
  }, [category, groups, query]);

  const selected = entries.find((entry) => entry.type.id === typeId)?.type;

  const handleSelect = useCallback((id: string) => setTypeId(id), []);
  const handleQuery = useCallback((event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value), []);
  const handleTitle = useCallback((event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value), []);

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!selected) {
        return;
      }
      setBusy(true);
      const id = await createArtifact(selected.id, title.trim() || selected.label);
      setBusy(false);
      if (id) {
        router.replace(artifactPath(id));
      }
    },
    [createArtifact, router, selected, title]
  );

  return (
    <SectionPage description="Pick a type. It starts with its outline, ready to edit." title="New artifact">
      <Input aria-label="Search types" className="h-11" onChange={handleQuery} placeholder="Search types" value={query} />
      <FilterChips onChange={setCategory} options={categories} value={category} />

      {entries.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {entries.map(({ categoryLabel, type }) => (
            <TypeCard categoryLabel={category === ALL ? categoryLabel : undefined} key={type.id} onSelect={handleSelect} selected={type.id === typeId} type={type} />
          ))}
        </ul>
      ) : (
        <p className="py-12 text-center text-muted-foreground text-sm">No type matches.</p>
      )}

      {selected ? (
        <form className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl border bg-background p-4 shadow-lg" onSubmit={handleSubmit}>
          <p className="text-sm">
            <span className="text-muted-foreground">Selected: </span>
            <span className="font-medium">{selected.label}</span>
          </p>
          <div className="flex gap-2">
            <Input aria-label="Title" className="min-w-0 flex-1" onChange={handleTitle} placeholder={`Title (${selected.label})`} value={title} />
            <Button disabled={busy} type="submit">
              Create
            </Button>
          </div>
        </form>
      ) : null}
    </SectionPage>
  );
}
