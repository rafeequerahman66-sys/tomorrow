"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sun,
  Moon,
  ListChecks,
  CalendarDays,
  Droplet,
  BarChart3,
  History as HistoryIcon,
  Repeat,
  BookOpen,
  Timer,
  Settings2,
  Volume2,
  VolumeX,
  Check,
} from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import type { View } from "@/lib/types";

import { Dashboard } from "@/components/views/Dashboard";
import { TasksView } from "@/components/views/TasksView";
import { CalendarView } from "@/components/views/CalendarView";
import { WaterView } from "@/components/views/WaterView";
import { StatsView } from "@/components/views/StatsView";
import { HistoryView } from "@/components/views/HistoryView";
import { HabitsView } from "@/components/views/HabitsView";
import { JournalView } from "@/components/views/JournalView";
import { FocusView } from "@/components/views/FocusView";
import { SettingsView } from "@/components/views/SettingsView";
import { TaskEditorModal } from "@/components/TaskEditorModal";
import { EventEditorModal } from "@/components/EventEditorModal";

const NAV: { id: View; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "dashboard", label: "Today", Icon: Sun },
  { id: "tasks", label: "Tasks", Icon: ListChecks },
  { id: "calendar", label: "Calendar", Icon: CalendarDays },
  { id: "water", label: "Water", Icon: Droplet },
  { id: "stats", label: "Stats", Icon: BarChart3 },
  { id: "history", label: "History", Icon: HistoryIcon },
  { id: "habits", label: "Habits", Icon: Repeat },
  { id: "journal", label: "Journal", Icon: BookOpen },
  { id: "focus", label: "Focus", Icon: Timer },
  { id: "settings", label: "Settings", Icon: Settings2 },
];

function ViewSwitch({ view }: { view: View }) {
  switch (view) {
    case "dashboard":
      return <Dashboard />;
    case "tasks":
      return <TasksView />;
    case "calendar":
      return <CalendarView />;
    case "water":
      return <WaterView />;
    case "stats":
      return <StatsView />;
    case "history":
      return <HistoryView />;
    case "habits":
      return <HabitsView />;
    case "journal":
      return <JournalView />;
    case "focus":
      return <FocusView />;
    case "settings":
      return <SettingsView />;
  }
}

export function AppShell() {
  const store = useStore();
  const { db, ui, setView, onToggleTheme, onToggleMute } = store;
  const dark = db.settings.theme === "dark";
  const muted = db.settings.muted;

  const today = store.todayStr();
  const tom = store.tomorrowStr();
  const todoToday = db.tasks.filter((t) => !t.completed && t.scheduledDate === today).length;
  const tomCount = db.tasks.filter((t) => !t.completed && t.scheduledDate === tom).length;
  const taskBadge = todoToday + tomCount || null;

  return (
    <div
      data-theme={db.settings.theme}
      style={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Sidebar (desktop) */}
      <aside
        className="hidden md:flex"
        style={{
          width: 248,
          flex: "none",
          flexDirection: "column",
          padding: "22px 16px",
          borderRight: "1px solid var(--border)",
          background: "var(--surface)",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "6px 10px 22px" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              boxShadow: "0 4px 12px var(--accent-soft)",
            }}
          >
            <Check size={19} strokeWidth={2.6} />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 650, letterSpacing: "-.02em", lineHeight: 1 }}>
              Tomorrow
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
              plan it. forget it not.
            </div>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
          {NAV.map(({ id, label, Icon }) => {
            const active = ui.view === id;
            const badge = id === "tasks" ? taskBadge : null;
            return (
              <button
                key={id}
                onClick={() => setView(id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  padding: "9px 12px",
                  borderRadius: 11,
                  fontSize: 14,
                  fontWeight: active ? 600 : 500,
                  color: active ? "var(--accent)" : "var(--text2)",
                  background: active ? "var(--accent-soft)" : "transparent",
                  transition: "background .15s",
                }}
              >
                <span style={{ display: "inline-flex" }}>
                  <Icon size={19} />
                </span>
                <span style={{ flex: 1, textAlign: "left" }}>{label}</span>
                {badge != null && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      background: active ? "var(--accent)" : "var(--surface3)",
                      color: active ? "#fff" : "var(--muted)",
                      borderRadius: 7,
                      padding: "1px 7px",
                    }}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ display: "flex", gap: 8, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
          <button
            onClick={onToggleTheme}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              padding: 9,
              borderRadius: 11,
              background: "var(--surface2)",
              color: "var(--text2)",
              fontSize: 12.5,
              fontWeight: 550,
            }}
          >
            {dark ? <Moon size={16} /> : <Sun size={16} />}
            <span>{dark ? "Dark" : "Light"}</span>
          </button>
          <button
            onClick={onToggleMute}
            title="Toggle sounds"
            style={{
              width: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 9,
              borderRadius: 11,
              background: muted ? "var(--surface3)" : "var(--surface2)",
              color: muted ? "var(--muted)" : "var(--text2)",
            }}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </aside>

      {/* Main panel */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          overflowY: "auto",
          height: "100vh",
        }}
      >
        <div className="tmrw-main-pad">
          <AnimatePresence mode="wait">
            <motion.div
              key={ui.view}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <ViewSwitch view={ui.view} />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom bar (mobile) */}
      <nav
        className="flex md:hidden"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          background: "var(--surface)",
          borderTop: "1px solid var(--border)",
          padding: "8px 6px",
          gap: 2,
          overflowX: "auto",
          justifyContent: "space-between",
        }}
      >
        {NAV.map(({ id, label, Icon }) => {
          const active = ui.view === id;
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              aria-label={label}
              style={{
                flex: "1 0 auto",
                minWidth: 52,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
                padding: "5px 4px",
                borderRadius: 10,
                color: active ? "var(--accent)" : "var(--muted)",
                background: active ? "var(--accent-soft)" : "transparent",
                fontSize: 9.5,
                fontWeight: active ? 600 : 500,
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <TaskEditorModal />
      <EventEditorModal />
    </div>
  );
}
