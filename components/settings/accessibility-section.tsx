"use client";

import { usePreferences } from "@/hooks/use-preferences";
import { SettingsControlRow } from "./ui/settings-control-row";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsToggle } from "./ui/settings-toggle";

type Shortcut = {
  keys: string;
  action: string;
};

const SIDEBAR_SHORTCUT: Shortcut = { action: "Open or close the sidebar", keys: "Ctrl / Cmd + B" };

const COMPOSER_SHORTCUTS: readonly Shortcut[] = [
  { action: "Choose a command from the list that opens when a message starts with /", keys: "↑ ↓ then Enter or Tab" },
  { action: "Close the command list, cancel editing a message or stop a voice recording", keys: "Esc" },
];

function ShortcutRow({ action, keys }: Shortcut) {
  return (
    <SettingsControlRow title={action}>
      <kbd className="rounded-md bg-muted px-2 py-1 font-mono text-xs">{keys}</kbd>
    </SettingsControlRow>
  );
}

/** Accessibility & Shortcuts: display settings that help reading and moving, and the keyboard shortcuts that exist. */
export function AccessibilitySection() {
  const { preferences } = usePreferences();
  const sendShortcut: Shortcut = preferences.enterToSend
    ? { action: "Send the message (Shift + Enter makes a new line)", keys: "Enter" }
    : { action: "Send the message (Enter makes a new line)", keys: "Ctrl / Cmd + Enter" };

  return (
    <>
      <SettingsPageIntro>Make Planwise easier to see and use, and learn the keyboard shortcuts.</SettingsPageIntro>

      <SettingsSection title="Display">
        <SettingsToggle
          description="Turn off animations and transitions."
          prefKey="reduceMotion"
          title="Reduce motion"
        />
        <SettingsToggle
          description="Stronger borders and text colours."
          prefKey="highContrast"
          title="High contrast"
        />
        <SettingsToggle
          description="Show a clear ring around the item you reach with the keyboard."
          prefKey="focusIndicators"
          title="Focus indicators"
        />
      </SettingsSection>

      <SettingsSection description="Shortcuts that work today. They cannot be changed yet." title="Keyboard shortcuts">
        <ShortcutRow {...sendShortcut} />
        {COMPOSER_SHORTCUTS.map((shortcut) => (
          <ShortcutRow key={shortcut.keys} {...shortcut} />
        ))}
        <ShortcutRow {...SIDEBAR_SHORTCUT} />
      </SettingsSection>
    </>
  );
}
