"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { readLastPage } from "@/lib/last-page";
import { getPreferences } from "@/lib/preferences";

/** The start page is chosen once per tab, when Planwise opens. Later visits to "/" are the person's own choice. */
let hasChosenStartPage = false;

/** Opens the last page when Settings > General > Start page says so, and Planwise was opened on the home chat. */
export function useStartPage(): void {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hasChosenStartPage) {
      return;
    }
    hasChosenStartPage = true;

    const lastPage = readLastPage();
    if (pathname === "/" && getPreferences().startPage === "last" && lastPage) {
      router.replace(lastPage);
    }
  }, [pathname, router]);
}
