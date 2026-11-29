"use client";

import { useSyncExternalStore } from "react";
import { LOCAL_USER, type LocalUser } from "@/lib/auth";
import {
  type AuthStatus,
  getAuthStatus,
  getServerAuthStatus,
  getStoredUser,
  subscribeAuth,
} from "@/lib/fake-auth";

/** The signed-in user. Falls back to the default local user before sign-in or on the server. */
export function useCurrentUser(): LocalUser {
  const stored = useSyncExternalStore(subscribeAuth, getStoredUser, () => null);
  return stored ? { ...LOCAL_USER, ...stored } : LOCAL_USER;
}

export function useAuthStatus(): AuthStatus {
  return useSyncExternalStore(
    subscribeAuth,
    getAuthStatus,
    getServerAuthStatus
  );
}
