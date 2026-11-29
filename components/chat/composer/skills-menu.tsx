"use client";

import Link from "next/link";
import { type ChangeEvent, useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePreferences } from "@/hooks/use-preferences";
import { useSelectedSkills } from "@/hooks/use-selected-skills";
import { getAllSkills, isSkillEnabled, type Skill } from "@/lib/skills";
import { cn } from "@/lib/utils";

type SkillOptionProps = {
  skill: Skill;
  selected: boolean;
  onToggle: (id: string) => void;
};

function SkillOption({ skill, selected, onToggle }: SkillOptionProps) {
  const handleClick = useCallback(() => onToggle(skill.id), [onToggle, skill.id]);

  return (
    <button
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent",
        selected && "bg-accent"
      )}
      onClick={handleClick}
      type="button"
    >
      <Icon className="size-5 shrink-0" name={skill.icon} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{skill.name}</span>
        <span className="block truncate text-muted-foreground text-xs">
          {skill.category}
        </span>
      </span>
      {selected ? <Icon className="size-4 shrink-0 text-brand" name="check" /> : null}
    </button>
  );
}

function SkillGroup({
  label,
  skills,
  selectedIds,
  onToggle,
}: {
  label: string;
  skills: Skill[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
}) {
  if (skills.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-0.5">
      <p className="px-2.5 pt-1 pb-0.5 font-medium text-muted-foreground text-xs">{label}</p>
      {skills.map((skill) => (
        <SkillOption
          key={skill.id}
          onToggle={onToggle}
          selected={selectedIds.includes(skill.id)}
          skill={skill}
        />
      ))}
    </div>
  );
}

/**
 * "Skills" chip next to Tools. Opens a searchable list of the skills that are switched on (recently
 * used ones first); pick any number. Skills that are switched off are managed on the Skills page.
 */
export function SkillsMenu() {
  const { preferences } = usePreferences();
  const { ids, toggle } = useSelectedSkills();
  const [query, setQuery] = useState("");

  const handleQueryChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    []
  );

  const enabled = useMemo(
    () => getAllSkills(preferences.customSkills).filter((skill) => isSkillEnabled(skill, preferences)),
    [preferences]
  );

  const { recent, others } = useMemo(() => {
    const text = query.trim().toLowerCase();
    const matching = enabled.filter(
      (skill) => !text || skill.name.toLowerCase().includes(text) || skill.category.toLowerCase().includes(text)
    );
    const recentSkills = preferences.recentSkills
      .map((id) => matching.find((skill) => skill.id === id))
      .filter((skill): skill is Skill => skill !== undefined);
    return {
      others: matching.filter((skill) => !recentSkills.includes(skill)),
      recent: recentSkills,
    };
  }, [enabled, preferences.recentSkills, query]);

  const count = ids.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          aria-label={count > 0 ? `Skills: ${count} selected` : "Skills"}
          className={cn(
            "h-9 min-w-9 shrink gap-1.5 rounded-full",
            count > 0 ? "px-3 text-brand" : "w-9 px-0 sm:w-auto sm:px-3"
          )}
          type="button"
          variant="outline"
        >
          <Icon className="size-5 shrink-0" name="skills" />
          <span className={cn("truncate", count === 0 && "hidden sm:inline")}>
            {count > 0 ? `Skills · ${count}` : "Skills"}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-72 flex-col gap-2 p-2" side="top">
        <Input
          aria-label="Search skills"
          className="h-9"
          onChange={handleQueryChange}
          placeholder="Search skills"
          value={query}
        />
        <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
          <SkillGroup label="Recently used" onToggle={toggle} selectedIds={ids} skills={recent} />
          <SkillGroup
            label={recent.length > 0 ? "All skills" : "Skills"}
            onToggle={toggle}
            selectedIds={ids}
            skills={others}
          />
          {recent.length + others.length === 0 ? (
            <p className="px-2.5 py-4 text-center text-muted-foreground text-sm">
              No skill matches.
            </p>
          ) : null}
        </div>
        <Link
          className="px-2.5 py-1 font-medium text-brand text-sm"
          href="/skills"
        >
          Manage skills
        </Link>
      </PopoverContent>
    </Popover>
  );
}
