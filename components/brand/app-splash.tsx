"use client";

import { useRouter } from "next/navigation";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { Mascot } from "@/components/brand/mascot";
import { useStartPage } from "@/hooks/use-start-page";
import { WARM_ROUTES, warmUpData } from "@/lib/warm-up";

/** Shortest time the splash stays, so the pages and lists have time to load behind it. */
const SPLASH_MS = 3000;
const STORAGE_KEY = "planwise:splash-day";

type Phase = "checking" | "splash" | "done";

/** Today's date on the device, like `2026-11-22`. */
const today = () => new Date().toLocaleDateString("en-CA");

function hasSeenSplashToday(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === today();
  } catch {
    return true;
  }
}

function markSplashSeen(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, today());
  } catch {
    // Without storage the splash simply shows again next time.
  }
}

/**
 * The first visit of the day (also right after signing in) opens with a splash of at least three seconds.
 * The app is already mounted behind it, and its pages and lists load in the background meanwhile.
 */
export function AppSplash({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  useStartPage();

  useEffect(() => {
    if (hasSeenSplashToday()) {
      setPhase("done");
      return;
    }

    setPhase("splash");
    warmUpData();
    for (const route of WARM_ROUTES) {
      router.prefetch(route);
    }

    const timer = window.setTimeout(() => {
      markSplashSeen();
      setPhase("done");
    }, SPLASH_MS);

    return () => window.clearTimeout(timer);
  }, [router]);

  if (phase === "checking") {
    return <div className="h-dvh bg-background" />;
  }

  return (
    <>
      {children}
      {phase === "splash" ? (
        <div
          aria-busy="true"
          aria-label="Loading Planwise"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-background"
          role="status"
          style={{ "--splash-duration": `${SPLASH_MS}ms` } as CSSProperties}
        >
          <Mascot size={132} variant="jump" />
          <span className="font-semibold text-2xl tracking-tight">Planwise</span>
          <div className="h-1 w-40 overflow-hidden rounded-full bg-foreground/10">
            <div className="splash-progress h-full w-full rounded-full bg-brand" />
          </div>
        </div>
      ) : null}
    </>
  );
}
