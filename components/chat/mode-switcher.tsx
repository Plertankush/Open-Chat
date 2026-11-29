"use client";

import { useRouter } from "next/navigation";
import { memo, useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { SoonBadge } from "@/components/shared/soon-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IconName } from "@/components/icons/icon-paths";
import { useMode } from "@/hooks/use-mode";
import {
  type AppMode,
  COMING_SOON_HREF,
  MODE_OPTIONS,
  type ModeOption,
} from "@/lib/mode";

const MODE_ICONS: Record<AppMode, IconName> = {
  ask: "blocks",
  create: "map",
};

type ModeMenuItemProps = {
  option: ModeOption;
  selected: boolean;
  onSelect: (mode: AppMode) => void;
};

function ModeMenuItem({ option, selected, onSelect }: ModeMenuItemProps) {
  const handleSelect = useCallback(() => {
    onSelect(option.value);
  }, [onSelect, option.value]);

  return (
    <DropdownMenuItem className="items-start gap-3" onSelect={handleSelect}>
      <Icon className="mt-0.5 size-5" name={MODE_ICONS[option.value]} />
      <span className="flex flex-1 flex-col">
        <span className="font-medium text-sm">{option.label}</span>
        <span className="text-muted-foreground text-xs">{option.description}</span>
      </span>
      {option.available ? null : (
        <SoonBadge className="mt-0.5" />
      )}
      {selected ? (
        <Icon className="mt-0.5 size-5 text-brand" name="check" />
      ) : null}
    </DropdownMenuItem>
  );
}

/** The current mode with a small arrow, beside the sidebar button. Click it and a small panel lists Ask and Create. Create is not built yet, so it opens the coming-soon page. */
function PureModeSwitcher() {
  const router = useRouter();
  const { mode, setMode } = useMode();
  const current = MODE_OPTIONS.find((option) => option.value === mode) ?? MODE_OPTIONS[0];

  const handleSelect = useCallback(
    (value: AppMode) => {
      const option = MODE_OPTIONS.find((item) => item.value === value);
      if (option && !option.available) {
        router.push(COMING_SOON_HREF);
        return;
      }
      setMode(value);
    },
    [router, setMode]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={`Mode: ${current.label}`}
          className="pointer-events-auto h-10 gap-1.5 px-3.5 text-[15px]"
          type="button"
          variant="outline"
        >
          <Icon className="size-5" name={MODE_ICONS[mode]} />
          {current.label}
          <Icon className="size-4" name="chevronDown" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className="w-72"
        collisionPadding={12}
        sideOffset={8}
      >
        {MODE_OPTIONS.map((option) => (
          <ModeMenuItem
            key={option.value}
            onSelect={handleSelect}
            option={option}
            selected={option.value === mode}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const ModeSwitcher = memo(PureModeSwitcher);
