"use client";

import { useStore } from "@/contexts/StoreProvider";

/**
 * Convenience hook exposing the app's notion of "today" / "tomorrow"
 * (which respects the simulated-day offset) plus the live Date.
 */
export function useToday() {
  const { todayStr, tomorrowStr, now } = useStore();
  return { today: todayStr(), tomorrow: tomorrowStr(), now: now() };
}
