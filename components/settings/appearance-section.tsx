"use client";

import { useTheme } from "next-themes";
import { type ReactNode, useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/hooks/use-preferences";
import { type AccentName, type Preferences, resetPreferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { AccentPicker } from "./accent-picker";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsSelect } from "./ui/settings-select";
import { type ThemeChoice, ThemePreview } from "./theme-preview";

const THEME_CHOICES: readonly { value: ThemeChoice; label: string }[] = [
  { label: "Dark", value: "dark" },
  { label: "Light", value: "light" },
];

type ThemeCardProps = {
  value: ThemeChoice;
  label: string;
  selected: boolean;
  onSelect: (value: ThemeChoice) => void;
};

function ThemeCard({ value, label, selected, onSelect }: ThemeCardProps) {
  const handleClick = useCallback(() => {
    onSelect(value);
  }, [onSelect, value]);

  return (
    <button
      aria-checked={selected}
      aria-label={label}
      className={cn(
        "aspect-[4/3] rounded-xl p-[3px] outline-none transition-shadow duration-150",
        selected
          ? "ring-2 ring-foreground"
          : "ring-1 ring-border hover:ring-foreground/40"
      )}
      onClick={handleClick}
      role="radio"
      title={label}
      type="button"
    >
      <ThemePreview theme={value} />
    </button>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-semibold text-base">{title}</h2>
        <p className="mt-1 text-muted-foreground text-sm">{description}</p>
      </div>
      {children}
    </section>
  );
}

/** Theme and accent colour card. Nothing changes until Save. */
function ThemeAndAccentCard() {
  const { resolvedTheme, setTheme } = useTheme();
  const { preferences, setPreference } = usePreferences();
  const [pendingTheme, setPendingTheme] = useState<ThemeChoice | null>(null);
  const [pendingAccent, setPendingAccent] = useState<AccentName | null>(null);

  const appliedTheme: ThemeChoice = resolvedTheme === "light" ? "light" : "dark";
  const theme = pendingTheme ?? appliedTheme;
  const accent = pendingAccent ?? preferences.accent;
  const isDirty = pendingTheme !== null || pendingAccent !== null;

  const handleCancel = useCallback(() => {
    setPendingTheme(null);
    setPendingAccent(null);
  }, []);

  const handleSave = useCallback(() => {
    setTheme(theme);
    setPreference("accent", accent);
    handleCancel();
    toast.success("Appearance saved");
  }, [accent, handleCancel, setPreference, setTheme, theme]);

  return (
    <div className="raised-card flex flex-col gap-8 rounded-xl p-5">
      <Section description="Dark is the default." title="Theme">
        <div aria-label="Theme" className="grid grid-cols-2 gap-3" role="radiogroup">
          {THEME_CHOICES.map((choice) => (
            <ThemeCard
              key={choice.value}
              label={choice.label}
              onSelect={setPendingTheme}
              selected={theme === choice.value}
              value={choice.value}
            />
          ))}
        </div>
      </Section>

      <Section
        description="Colour of the main buttons, switches and highlights."
        title="Accent color"
      >
        <AccentPicker
          onChange={setPendingAccent}
          theme={theme}
          value={accent}
        />
      </Section>

      <div className="flex gap-3 border-t pt-6">
        <Button
          className="h-11 flex-1"
          disabled={!isDirty}
          onClick={handleCancel}
          variant="outline"
        >
          Cancel
        </Button>
        <Button className="h-11 flex-1" disabled={!isDirty} onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  );
}

const TEXT_SIZE_CHOICES = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
] as const;

/** Everything on this page that goes back to normal with "Reset to defaults". */
const RESETTABLE: readonly (keyof Preferences)[] = ["accent", "textSize", "chatTextSize", "codeTextSize", "density"];

function ResetButton() {
  const { setTheme } = useTheme();

  const handleReset = useCallback(() => {
    setTheme("dark");
    resetPreferences(RESETTABLE);
    toast.success("Appearance reset to defaults");
  }, [setTheme]);

  return (
    <Button className="h-11 w-full" onClick={handleReset} variant="outline">
      Reset to defaults
    </Button>
  );
}

/** Appearance page: theme, accent colour, text sizes and density. Text and density change at once and save by themselves. */
export function AppearanceSection() {
  return (
    <>
      <SettingsPageIntro>Customize how Planwise looks and how content is displayed.</SettingsPageIntro>

      <ThemeAndAccentCard />

      <SettingsSection title="Typography">
        <SettingsSelect
          choices={TEXT_SIZE_CHOICES}
          description="Menus, pages and buttons."
          prefKey="textSize"
          title="Interface text size"
        />
        <SettingsSelect
          choices={TEXT_SIZE_CHOICES}
          description="The words in your chat messages and replies."
          prefKey="chatTextSize"
          title="Chat message text size"
        />
        <SettingsSelect
          choices={TEXT_SIZE_CHOICES}
          description="Code blocks inside replies."
          prefKey="codeTextSize"
          title="Code text size"
        />
      </SettingsSection>

      <SettingsSection title="Layout">
        <SettingsSelect
          choices={[
            { label: "Comfortable", value: "comfortable" },
            { label: "Compact", value: "compact" },
          ]}
          description="Compact puts messages closer together."
          prefKey="density"
          title="Chat density"
        />
      </SettingsSection>

      <ResetButton />
    </>
  );
}
