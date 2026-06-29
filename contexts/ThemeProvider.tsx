"use client";

import * as React from "react";
import { useStore } from "./StoreProvider";

/**
 * Syncs the persisted theme (from the store) onto the document element so the
 * body background, scrollbars, and form controls pick up the right tokens.
 * The app shell also stamps data-theme on its own wrapper.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { db } = useStore();
  const theme = db.settings.theme;

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return <>{children}</>;
}
