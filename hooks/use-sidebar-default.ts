"use client";

import { useEffect } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { getPreferences } from "@/lib/preferences";

/** Applied once per tab: the sidebar remounts when the page changes between layouts and must not close again. */
let hasAppliedSidebarDefault = false;

/** Closes the sidebar at start on a computer when Settings > General > Sidebar says "Collapsed". */
export function useSidebarDefault(): void {
  const { isMobile, setOpen } = useSidebar();

  useEffect(() => {
    if (hasAppliedSidebarDefault) {
      return;
    }
    hasAppliedSidebarDefault = true;

    if (!isMobile && getPreferences().sidebarDefault === "collapsed") {
      setOpen(false);
    }
  }, [isMobile, setOpen]);
}
