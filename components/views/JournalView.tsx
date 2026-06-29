"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Smile, Meh, Frown } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { parse, relDate, shiftStr } from "@/lib/dates";
import type { Mood } from "@/lib/types";

const MOODS: [Mood, React.ComponentType<{ size?: number }>, string][] = [
  ["happy", Smile, "#22c55e"],
  ["neutral", Meh, "#f59e0b"],
  ["sad", Frown, "#ef4444"],
];

export function JournalView() {
  const store = useStore();
  const { db, ui, setUI, setMood, setJournal } = store;
  const today = store.todayStr();
  const jds = shiftStr(today, ui.journalOffset);

  const text = db.journal[jds] || "";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const jmood = db.moods[jds];
  const canGoNext = ui.journalOffset < 0;

  return (
    <div>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Journal</h1>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "11px 14px", boxShadow: "var(--shadow)" }}>
        <button onClick={() => setUI({ journalOffset: ui.journalOffset - 1 })} style={{ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface2)" }}>
          <ChevronLeft size={17} />
        </button>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14.5, fontWeight: 620 }}>
            {relDate(jds, db.simOffset) + " · " + parse(jds).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {MOODS.map(([k, Icon, col]) => {
              const on = jmood === k;
              return (
                <button
                  key={k}
                  onClick={() => setMood(jds, k)}
                  style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid " + (on ? col : "var(--border)"), background: on ? col + "22" : "var(--surface2)", color: on ? col : "var(--muted)" }}
                >
                  <Icon size={20} />
                </button>
              );
            })}
          </div>
        </div>
        <button
          onClick={() => { if (canGoNext) setUI({ journalOffset: ui.journalOffset + 1 }); }}
          style={{ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface2)", opacity: canGoNext ? 1 : 0.35, pointerEvents: canGoNext ? "auto" : "none" }}
        >
          <ChevronRight size={17} />
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setJournal(e.target.value)}
        placeholder="Write about your day — wins, ideas, what's on your mind…"
        style={{ width: "100%", minHeight: 300, marginTop: 14, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 22, fontSize: 15, lineHeight: 1.7, boxShadow: "var(--shadow)" }}
      />
      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8, textAlign: "right" }}>{words} words · saved automatically</div>
    </div>
  );
}
