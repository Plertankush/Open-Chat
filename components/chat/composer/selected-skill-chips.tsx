"use client";

import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { useSelectedSkills } from "@/hooks/use-selected-skills";
import { usePreferences } from "@/hooks/use-preferences";
import { resolveActiveSkills, type Skill } from "@/lib/skills";

function SkillChip({ skill, onRemove }: { skill: Skill; onRemove: (id: string) => void }) {
  const handleRemove = useCallback(() => onRemove(skill.id), [onRemove, skill.id]);

  return (
    <li className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border bg-background pr-1 pl-2.5 text-xs">
      <Icon className="size-4 text-brand" name={skill.icon} />
      <span className="font-medium">{skill.name}</span>
      <button
        aria-label={`Remove ${skill.name}`}
        className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-accent"
        onClick={handleRemove}
        type="button"
      >
        <Icon className="size-3.5" name="close" />
      </button>
    </li>
  );
}

/** The skills picked for this task, as removable chips above the message box. Hidden when none are active. */
export function SelectedSkillChips() {
  const { clear, ids, remove } = useSelectedSkills();
  const { preferences } = usePreferences();
  const skills = resolveActiveSkills(ids, preferences);

  if (skills.length === 0) {
    return null;
  }

  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto px-3 pt-3 no-scrollbar">
      <ul aria-label="Skills in use" className="flex gap-2">
        {skills.map((skill) => (
          <SkillChip key={skill.id} onRemove={remove} skill={skill} />
        ))}
      </ul>
      {skills.length > 1 ? (
        <button
          className="shrink-0 px-1 text-muted-foreground text-xs hover:text-foreground"
          onClick={clear}
          type="button"
        >
          Clear all
        </button>
      ) : null}
    </div>
  );
}
