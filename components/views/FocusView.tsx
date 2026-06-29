"use client";

import * as React from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { RingProgress } from "@/components/RingProgress";

const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 9,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
});

export function FocusView() {
  const store = useStore();
  const { db, ui, pomoToggle, pomoReset, pomoSet } = store;
  const today = store.todayStr();
  const p = ui.pomo;

  const tot = p.mode === "focus" ? 1500 : 300;
  const mm = Math.floor(p.remaining / 60);
  const ss = p.remaining % 60;
  const timeLabel = String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
  const cycles = db.pomoCycles[today] || 0;
  const color = p.mode === "focus" ? "var(--accent)" : "#22c55e";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 20 }}>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0, alignSelf: "flex-start" }}>Focus</h1>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4, alignSelf: "flex-start" }}>Pomodoro · 25 min focus / 5 min break</div>

      <div style={{ display: "flex", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: 3, marginTop: 34 }}>
        <button onClick={() => pomoSet("focus")} style={segBtn(p.mode === "focus")}>Focus</button>
        <button onClick={() => pomoSet("break")} style={segBtn(p.mode === "break")}>Break</button>
      </div>

      <div style={{ marginTop: 30 }}>
        <RingProgress size={280} stroke={14} progress={p.remaining / tot} color={color}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 60, fontWeight: 300, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{timeLabel}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 550, marginTop: 2 }}>
              {p.mode === "focus" ? "Focus time" : "Take a break"}
            </div>
          </div>
        </RingProgress>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 34 }}>
        <button onClick={pomoReset} style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--surface2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text2)" }}>
          <RotateCcw size={19} />
        </button>
        <button
          onClick={pomoToggle}
          style={{ width: 72, height: 72, borderRadius: "50%", background: p.mode === "focus" ? "var(--accent)" : "#22c55e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 22px rgba(0,0,0,.12)", paddingLeft: p.running ? 0 : 4 }}
        >
          {p.running ? <Pause size={26} /> : <Play size={26} />}
        </button>
      </div>

      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 24 }}>
        Completed sessions today: <strong style={{ color: "var(--text)" }}>{cycles}</strong>
      </div>
    </div>
  );
}
