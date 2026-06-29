"use client";

import * as React from "react";
import { Flame, Trash2 } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { parse, relDate, shiftStr } from "@/lib/dates";
import { HabitIcon } from "@/components/HabitIcon";

export function HabitsView() {
  const store = useStore();
  const { db, ui, setUI, addHabit, toggleHabit, deleteHabit, habitStreak } = store;
  const today = store.todayStr();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Habits</h1>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Build momentum, one day at a time.</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 9, marginTop: 22 }}>
        <input
          value={ui.habitDraft}
          onChange={(e) => setUI({ habitDraft: e.target.value })}
          onKeyDown={(e) => { if (e.key === "Enter") addHabit(); }}
          placeholder="New habit (e.g. Meditate 10 min)…"
          style={{ flex: 1, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 15px", fontSize: 14, boxShadow: "var(--shadow)" }}
        />
        <button onClick={addHabit} style={{ background: "var(--accent)", color: "#fff", fontWeight: 600, padding: "0 20px", borderRadius: 12 }}>
          Add
        </button>
      </div>

      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
        {db.habits.map((h) => {
          const streak = habitStreak(h);
          return (
            <div
              key={h.id}
              className="tmrw-row"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px", boxShadow: "var(--shadow)", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 11, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: h.soft, color: h.color }}>
                <HabitIcon name={h.icon} size={19} />
              </div>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{h.name}</div>
                <div style={{ fontSize: 12, color: "var(--accent)", fontWeight: 550, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                  <Flame size={13} />
                  {streak} day streak
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {[6, 5, 4, 3, 2, 1, 0].map((n) => {
                  const ds = shiftStr(today, -n);
                  const on = !!h.done[ds];
                  return (
                    <button
                      key={n}
                      onClick={() => toggleHabit(h.id, ds)}
                      title={relDate(ds, db.simOffset)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        fontSize: 11,
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid " + (on ? h.color : "var(--border)"),
                        background: on ? h.color : "var(--surface2)",
                        color: on ? "#fff" : "var(--muted)",
                        transition: "all .15s",
                      }}
                    >
                      {parse(ds).toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1)}
                    </button>
                  );
                })}
              </div>
              <button className="tmrw-rowact" onClick={() => deleteHabit(h.id)} style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
        {db.habits.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)", fontSize: 14 }}>No habits yet — add one above.</div>
        )}
      </div>
    </div>
  );
}
