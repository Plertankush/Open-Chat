"use client";

import { useCallback, useEffect, useState } from "react";

/** The browser's answer: not asked yet, allowed, blocked, or this browser cannot show notifications. */
export type BrowserNotificationState = NotificationPermission | "unsupported";

const currentState = (): BrowserNotificationState =>
  typeof Notification === "undefined" ? "unsupported" : Notification.permission;

/** Follows the browser's notification permission and can ask for it. */
export function useBrowserNotifications() {
  const [state, setState] = useState<BrowserNotificationState>("default");

  useEffect(() => {
    setState(currentState());
  }, []);

  /** Shows the browser's permission prompt when needed. Returns true when notifications are allowed. */
  const request = useCallback(async (): Promise<boolean> => {
    if (typeof Notification === "undefined") {
      return false;
    }
    const result = await Notification.requestPermission();
    setState(result);
    return result === "granted";
  }, []);

  return { request, state };
}
