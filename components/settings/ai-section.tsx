import { chatModels } from "@/lib/ai/models";
import { SettingsControlRow } from "./ui/settings-control-row";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsSelect } from "./ui/settings-select";
import { SettingsToggle } from "./ui/settings-toggle";

/** AI preferences page: the model, how answers are written and which context Planwise may use. */
export function AiSection() {
  const [model] = chatModels;

  return (
    <>
      <SettingsPageIntro>Control how Planwise responds and uses AI capabilities.</SettingsPageIntro>

      <SettingsSection title="Default model">
        <SettingsControlRow description={model.description} title="Model">
          <span className="text-muted-foreground text-sm">{model.name}</span>
        </SettingsControlRow>
      </SettingsSection>

      <SettingsSection title="Response behaviour">
        <SettingsSelect
          choices={[
            { label: "Concise", value: "concise" },
            { label: "Balanced", value: "balanced" },
            { label: "Detailed", value: "detailed" },
          ]}
          description="How much detail each answer goes into."
          prefKey="responseLength"
          title="Response length"
        />
        <SettingsSelect
          choices={[
            { label: "Same as my question", value: "auto" },
            { label: "English", value: "en" },
            { label: "Hindi", value: "hi" },
            { label: "Spanish", value: "es" },
            { label: "French", value: "fr" },
            { label: "German", value: "de" },
          ]}
          description="Only for answers written by Planwise. The app language is under Language & Region."
          prefKey="responseLanguage"
          title="Answer language"
        />
        <SettingsToggle
          description="Show the thinking behind a reply when the model provides it."
          prefKey="showReasoning"
          title="Show reasoning"
        />
        <SettingsToggle
          description="Planwise asks one short question when your request is unclear."
          prefKey="askClarifying"
          title="Ask before guessing"
        />
      </SettingsSection>

      <SettingsSection title="Context">
        <SettingsToggle
          description="Allow selected Skills to guide the current task."
          prefKey="useSkills"
          title="Use selected Skills"
        />
        <SettingsToggle
          description="Allow the open Cluster's instructions and notes to inform answers."
          prefKey="useWorkspaceContext"
          title="Use Cluster context"
        />
      </SettingsSection>

      <p className="px-1 text-muted-foreground text-xs">
        Length, language, Skills and Cluster context are sent with every message. Web research and tool selection will
        appear here when Planwise can use them.
      </p>
    </>
  );
}
