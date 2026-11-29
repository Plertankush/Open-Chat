"use client";

import { useEffect } from "react";
import { usePreferences } from "@/hooks/use-preferences";

/**
 * Copies the saved look onto <html> as data attributes, so the CSS in styles/accents.css and styles/display.css
 * can react to it: accent colour, text sizes, density, reduced motion, contrast and focus rings.
 * A value that is the default sets no attribute.
 */
export function AppearanceSync() {
  const { preferences } = usePreferences();
  const { accent, textSize, chatTextSize, codeTextSize, density, reduceMotion, highContrast, focusIndicators } =
    preferences;

  useEffect(() => {
    const { dataset } = document.documentElement;
    const set = (name: string, value: string | undefined) => {
      if (value === undefined) {
        delete dataset[name];
      } else {
        dataset[name] = value;
      }
    };

    set("accent", accent === "none" ? undefined : accent);
    set("textSize", textSize === "medium" ? undefined : textSize);
    set("chatText", chatTextSize === "medium" ? undefined : chatTextSize);
    set("codeText", codeTextSize === "medium" ? undefined : codeTextSize);
    set("density", density === "comfortable" ? undefined : density);
    set("reduceMotion", reduceMotion ? "true" : undefined);
    set("contrast", highContrast ? "high" : undefined);
    set("focus", focusIndicators ? "visible" : undefined);
  }, [accent, textSize, chatTextSize, codeTextSize, density, reduceMotion, highContrast, focusIndicators]);

  return null;
}
