"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { FilterChips } from "@/components/shared/filter-chips";
import { IconTile, ListCard, SectionList } from "@/components/shared/section-list";
import { SectionAddButton, SectionPage } from "@/components/shared/section-page";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { usePreferences } from "@/hooks/use-preferences";
import { useSelectedSkills } from "@/hooks/use-selected-skills";
import type { CustomSkill } from "@/lib/preferences";
import {
  getAllSkills,
  isSkillEnabled,
  SKILL_CATEGORIES,
  type Skill,
} from "@/lib/skills";
import { SkillDetailDialog } from "./skill-detail-dialog";
import { SkillFormDialog } from "./skill-form-dialog";

const FILTERS = ["All", ...SKILL_CATEGORIES] as const;
type CategoryFilter = (typeof FILTERS)[number];

type SkillRowProps = {
  skill: Skill;
  enabled: boolean;
  onOpen: (skill: Skill) => void;
  onToggle: (skill: Skill) => void;
};

function SkillRow({ skill, enabled, onOpen, onToggle }: SkillRowProps) {
  const handleOpen = useCallback(() => onOpen(skill), [onOpen, skill]);
  const handleToggle = useCallback(() => onToggle(skill), [onToggle, skill]);

  return (
    <ListCard className="flex items-center">
      <button
        className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left transition-colors hover:bg-accent"
        onClick={handleOpen}
        type="button"
      >
        <IconTile>
          <Icon className="size-6" name={skill.icon} />
        </IconTile>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold text-base">{skill.name}</span>
          <span className="text-muted-foreground text-sm leading-snug">
            {skill.description}
          </span>
        </span>
      </button>
      <span className="pr-3">
        <ToggleSwitch
          checked={enabled}
          label={`${skill.name} on or off`}
          onCheckedChange={handleToggle}
        />
      </span>
    </ListCard>
  );
}

/** Skills page: search, category filters, switch skills on or off, open one for details, use it in a chat, and add your own with +. */
export function SkillsPage() {
  const router = useRouter();
  const { preferences, setPreference } = usePreferences();
  const { selectOnly } = useSelectedSkills();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomSkill | null>(null);

  const allSkills = useMemo(
    () => getAllSkills(preferences.customSkills),
    [preferences.customSkills]
  );
  const detail = allSkills.find((skill) => skill.id === detailId) ?? null;

  const setEnabled = useCallback(
    (skill: Skill, enabled: boolean) => {
      const others = preferences.disabledSkills.filter((id) => id !== skill.id);
      setPreference("disabledSkills", enabled ? others : [...others, skill.id]);
    },
    [preferences.disabledSkills, setPreference]
  );

  const handleToggle = useCallback(
    (skill: Skill) => setEnabled(skill, !isSkillEnabled(skill, preferences)),
    [preferences, setEnabled]
  );

  const handleOpenDetail = useCallback((skill: Skill) => setDetailId(skill.id), []);
  const handleCloseDetail = useCallback(() => setDetailId(null), []);

  const handleUseInChat = useCallback(
    (skill: Skill) => {
      setEnabled(skill, true);
      selectOnly(skill.id);
      setDetailId(null);
      router.push("/");
    },
    [router, selectOnly, setEnabled]
  );

  const handleOpenNew = useCallback(() => {
    setEditing(null);
    setIsFormOpen(true);
  }, []);

  const handleEdit = useCallback(
    (skill: Skill) => {
      setEditing(preferences.customSkills.find((custom) => custom.id === skill.id) ?? null);
      setDetailId(null);
      setIsFormOpen(true);
    },
    [preferences.customSkills]
  );

  const handleSave = useCallback(
    (saved: CustomSkill) => {
      const exists = preferences.customSkills.some((custom) => custom.id === saved.id);
      setPreference(
        "customSkills",
        exists
          ? preferences.customSkills.map((custom) => (custom.id === saved.id ? saved : custom))
          : [...preferences.customSkills, saved]
      );
      toast.success(exists ? "Skill saved" : "Skill added");
    },
    [preferences.customSkills, setPreference]
  );

  const handleDelete = useCallback(
    (skill: Skill) => {
      setPreference(
        "customSkills",
        preferences.customSkills.filter((custom) => custom.id !== skill.id)
      );
      setPreference(
        "disabledSkills",
        preferences.disabledSkills.filter((id) => id !== skill.id)
      );
      setPreference(
        "recentSkills",
        preferences.recentSkills.filter((id) => id !== skill.id)
      );
      setDetailId(null);
      toast.success("Skill deleted");
    },
    [preferences.customSkills, preferences.disabledSkills, preferences.recentSkills, setPreference]
  );

  const visibleSkills = useMemo(() => {
    const text = query.trim().toLowerCase();
    return allSkills.filter(
      (skill) =>
        (category === "All" || skill.category === category) &&
        (!text ||
          skill.name.toLowerCase().includes(text) ||
          skill.description.toLowerCase().includes(text))
    );
  }, [allSkills, category, query]);

  const handleClearFilters = useCallback(() => {
    setQuery("");
    setCategory("All");
  }, []);

  return (
    <SectionPage
      action={<SectionAddButton label="Add a skill" onClick={handleOpenNew} />}
      description="Choose what kind of work Planwise should do."
      search={{ label: "Search skills", onChange: setQuery, value: query }}
      title="Skills"
    >
      <FilterChips onChange={setCategory} options={FILTERS} value={category} />

      {visibleSkills.length > 0 ? (
        <SectionList>
          {visibleSkills.map((skill) => (
            <SkillRow
              enabled={isSkillEnabled(skill, preferences)}
              key={skill.id}
              onOpen={handleOpenDetail}
              onToggle={handleToggle}
              skill={skill}
            />
          ))}
        </SectionList>
      ) : (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-muted-foreground text-sm">No skill matches.</p>
          <div className="flex gap-2">
            <button className="font-medium text-brand text-sm" onClick={handleClearFilters} type="button">
              Clear filters
            </button>
            <button className="font-medium text-brand text-sm" onClick={handleOpenNew} type="button">
              Add a skill
            </button>
          </div>
        </div>
      )}
      <p className="px-1 text-muted-foreground text-xs">
        Pick skills in a chat with the Skills button next to the message box. Your choices
        are saved in this browser. Preview: replies show the skills in use, but the planner
        is not connected yet.
      </p>

      <SkillDetailDialog
        enabled={detail ? isSkillEnabled(detail, preferences) : false}
        onClose={handleCloseDetail}
        onDelete={handleDelete}
        onEdit={handleEdit}
        onToggleEnabled={handleToggle}
        onUseInChat={handleUseInChat}
        skill={detail}
      />
      <SkillFormDialog
        onOpenChange={setIsFormOpen}
        onSave={handleSave}
        open={isFormOpen}
        skill={editing}
      />
    </SectionPage>
  );
}
