"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { rememberLastPage } from "@/lib/last-page";
import { getPopCount, recordPageChange } from "@/lib/navigation-state";
import { endPendingNavigation } from "@/lib/pending-navigation";

/** Renders nothing. Notes every page change for the back button, and ends the "opening" state of the sidebar. */
export function NavigationTracker() {
  const pathname = usePathname();
  const lastPopCount = useRef(getPopCount());
  const isFirstPage = useRef(true);

  useEffect(() => {
    endPendingNavigation();
    rememberLastPage(pathname);

    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }

    recordPageChange(getPopCount() !== lastPopCount.current);
    lastPopCount.current = getPopCount();
  }, [pathname]);

  return null;
}
