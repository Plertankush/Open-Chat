"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { getPopCount } from "@/lib/navigation-state";
import { startPendingNavigation } from "@/lib/pending-navigation";
import {
  clearPanelOrigin,
  isAtPanelOrigin,
  rememberPanelOrigin,
} from "@/lib/panel-return";

/** Kept outside the hook: the sidebar remounts when the page changes between layouts, and the count must survive that. */
let seenPopCount = 0;

/**
 * What every link in the sidebar panel does when it is pressed: remember this page (so Back can open the
 * panel here again), show the target as "opening" at once, and close the panel on phones.
 */
export function usePanelNavigate() {
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();

  return useCallback(
    (href?: string) => {
      if (isMobile) {
        rememberPanelOrigin();
      }
      if (href && href !== pathname) {
        startPendingNavigation(href);
      }
      setOpenMobile(false);
    },
    [isMobile, pathname, setOpenMobile]
  );
}

/**
 * Back from a page opened through the panel lands on the page the panel was opened from, with the panel open again.
 * Only a Back / Forward press brings the panel up: a normal link to the same page does not.
 */
export function useReopenPanelOnBack() {
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();

  useEffect(() => {
    const wasBackOrForward = getPopCount() !== seenPopCount;
    seenPopCount = getPopCount();

    if (!isAtPanelOrigin()) {
      return;
    }

    if (wasBackOrForward && isMobile) {
      setOpenMobile(true);
    }
    clearPanelOrigin();
  }, [isMobile, pathname, setOpenMobile]);
}
