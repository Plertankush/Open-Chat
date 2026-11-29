import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsSelect } from "./ui/settings-select";
import { SettingsToggle } from "./ui/settings-toggle";

/** General page: where Planwise starts, how the chat behaves and how the sidebar opens. */
export function GeneralSection() {
  return (
    <>
      <SettingsPageIntro>Choose how Planwise behaves when you chat and navigate.</SettingsPageIntro>

      <SettingsSection title="Startup">
        <SettingsSelect
          choices={[
            { label: "New chat", value: "new" },
            { label: "Last opened page", value: "last" },
          ]}
          description="The page Planwise opens when you start it."
          prefKey="startPage"
          title="Default start page"
        />
      </SettingsSection>

      <SettingsSection title="Chat behaviour">
        <SettingsToggle
          description="On: Enter sends, Shift + Enter makes a new line. Off: Enter makes a new line, Ctrl or Cmd + Enter sends."
          prefKey="enterToSend"
          title="Enter to send"
        />
        <SettingsToggle
          description="Automatically create titles for new conversations."
          prefKey="autoTitles"
          title="Auto-generate chat titles"
        />
        <SettingsToggle
          description="Display the time under your messages."
          prefKey="showTimestamps"
          title="Show message timestamps"
        />
        <SettingsToggle
          description="Ask before permanently deleting content."
          prefKey="confirmDelete"
          title="Confirm before deleting"
        />
        <SettingsToggle
          description="Keep the newest part of a reply in view while it is written."
          prefKey="autoScroll"
          title="Scroll to the latest message"
        />
      </SettingsSection>

      <SettingsSection title="Interface">
        <SettingsSelect
          choices={[
            { label: "Expanded", value: "expanded" },
            { label: "Collapsed", value: "collapsed" },
          ]}
          description="Whether the sidebar is open when Planwise starts on a computer."
          prefKey="sidebarDefault"
          title="Sidebar default"
        />
      </SettingsSection>
    </>
  );
}
