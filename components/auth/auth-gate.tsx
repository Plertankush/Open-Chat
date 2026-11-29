"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { AppSplash } from "@/components/brand/app-splash";
import { useAuthStatus } from "@/hooks/use-current-user";

/** Pages anyone can open without signing in. */
const PUBLIC_PATHS = ["/register", "/login"];
const AUTH_PATHS = ["/register", "/login"];

/**
 * Sends first-time visitors to the sign-up page, and signed-in users away from it.
 * This is a pretend sign-in for the frontend-only preview (see lib/fake-auth.ts).
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const status = useAuthStatus();
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (status === "signedOut" && !isPublic) {
      router.replace("/register");
    } else if (status === "signedIn" && AUTH_PATHS.includes(pathname)) {
      router.replace("/");
    }
  }, [isPublic, pathname, router, status]);

  if (!isPublic && status !== "signedIn") {
    return <div className="h-dvh bg-background" />;
  }

  return isPublic ? children : <AppSplash>{children}</AppSplash>;
}
