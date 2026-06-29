"use client";

import * as React from "react";
import { StoreProvider } from "@/contexts/StoreProvider";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { AppShell } from "@/components/AppShell";

export default function Page() {
  // Client-only: avoid SSR/hydration mismatch since all state lives in the
  // browser (localStorage + Date-based "today").
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
        }}
      />
    );
  }

  return (
    <StoreProvider>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </StoreProvider>
  );
}
