"use client";

import { useTheme } from "next-themes";
import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { PillDock, type PillDockOption } from "@/components/ui/pill-dock";

type ThemeName = "dark" | "light";

const THEME_OPTIONS: readonly PillDockOption<ThemeName>[] = [
  { icon: <Icon name="moon" size={20} />, label: "Dark", value: "dark" },
  { icon: <Icon name="sun" size={20} />, label: "Light", value: "light" },
];

/** Dark / Light switch. Dark is the default theme. */
export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();

  const handleChange = useCallback(
    (theme: ThemeName) => {
      setTheme(theme);
    },
    [setTheme]
  );

  return (
    <PillDock
      label="Theme"
      onChange={handleChange}
      options={THEME_OPTIONS}
      value={resolvedTheme === "light" ? "light" : "dark"}
    />
  );
}
