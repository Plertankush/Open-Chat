"use client";

import { useIsClient } from "@/hooks/use-is-client";
import { useRegionalFormat } from "@/hooks/use-regional-format";
import { REGIONS, TIME_ZONES } from "@/lib/regional";
import { SettingsControlRow } from "./ui/settings-control-row";
import { SettingsPageIntro } from "./ui/settings-page-intro";
import { SettingsSection } from "./ui/settings-section";
import { SettingsSelect } from "./ui/settings-select";

const DEVICE_DEFAULT = { label: "Device default", value: "auto" };

const REGION_CHOICES = [DEVICE_DEFAULT, ...REGIONS.map(({ label, value }) => ({ label, value }))];
const TIME_ZONE_CHOICES = [DEVICE_DEFAULT, ...TIME_ZONES];

/** A fixed moment, so the preview only changes when the settings change. */
const SAMPLE_DATE = new Date(Date.UTC(2026, 10, 22, 15, 5));
const SAMPLE_NUMBER = 1_234_567.89;

/** Shows today's formats on a sample date, time and number. Waits for the browser because the device decides the "Device default" values. */
function FormatPreview() {
  const isClient = useIsClient();
  const format = useRegionalFormat();

  return (
    <SettingsControlRow description="How these settings write a sample date, time and number." stacked title="Preview">
      <p className="text-muted-foreground text-sm">
        {isClient
          ? `${format.date(SAMPLE_DATE)} · ${format.time(SAMPLE_DATE)} · ${format.number(SAMPLE_NUMBER)}`
          : " "}
      </p>
    </SettingsControlRow>
  );
}

/** Language & Region: the app language, and how dates, times and numbers are written. */
export function LanguageSection() {
  return (
    <>
      <SettingsPageIntro>Choose the language of the app and how dates, times and numbers look.</SettingsPageIntro>

      <SettingsSection title="Language">
        <SettingsControlRow
          description="More languages will be added when they are translated. Replies can already be in another language under AI Preferences."
          title="App language"
        >
          <span className="text-muted-foreground text-sm">English</span>
        </SettingsControlRow>
      </SettingsSection>

      <SettingsSection title="Region">
        <SettingsSelect
          choices={REGION_CHOICES}
          description="Decides the default way dates and numbers are written."
          prefKey="region"
          title="Region"
        />
        <SettingsSelect
          choices={TIME_ZONE_CHOICES}
          description="Times in chats and lists are shown in this zone."
          prefKey="timeZone"
          title="Time zone"
        />
      </SettingsSection>

      <SettingsSection title="Formats">
        <SettingsSelect
          choices={[
            { label: "Follow region", value: "auto" },
            { label: "DD/MM/YYYY", value: "dmy" },
            { label: "MM/DD/YYYY", value: "mdy" },
            { label: "YYYY-MM-DD", value: "ymd" },
          ]}
          prefKey="dateFormat"
          title="Date format"
        />
        <SettingsSelect
          choices={[
            { label: "Follow region", value: "auto" },
            { label: "12-hour", value: "12h" },
            { label: "24-hour", value: "24h" },
          ]}
          prefKey="timeFormat"
          title="Time format"
        />
        <SettingsSelect
          choices={[
            { label: "Follow region", value: "auto" },
            { label: "1,234,567.89", value: "comma" },
            { label: "1.234.567,89", value: "dot" },
            { label: "12,34,567.89", value: "indian" },
          ]}
          prefKey="numberFormat"
          title="Number format"
        />
        <FormatPreview />
      </SettingsSection>
    </>
  );
}
