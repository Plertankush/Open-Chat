"use client";

import { useMemo } from "react";
import { usePreferences } from "@/hooks/use-preferences";
import { formatDate, formatNumber, formatTime } from "@/lib/regional";

/** Date, time and number writers that follow Settings > Language & Region. */
export function useRegionalFormat() {
  const { preferences } = usePreferences();
  const { region, timeZone, dateFormat, timeFormat, numberFormat } = preferences;

  return useMemo(() => {
    const regional = { dateFormat, numberFormat, region, timeFormat, timeZone };
    return {
      date: (date: Date) => formatDate(date, regional),
      number: (value: number) => formatNumber(value, regional),
      time: (date: Date) => formatTime(date, regional),
    };
  }, [dateFormat, numberFormat, region, timeFormat, timeZone]);
}
