import { Icon, type IconName } from "@/components/icons/icon";

type SettingsEmptyStateProps = {
  icon: IconName;
  title: string;
  description: string;
};

/** Centered message for a page or list that has nothing in it yet. */
export function SettingsEmptyState({ icon, title, description }: SettingsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Icon className="size-8" name={icon} />
      <p className="font-medium text-sm">{title}</p>
      <p className="max-w-xs text-muted-foreground text-sm">{description}</p>
    </div>
  );
}
