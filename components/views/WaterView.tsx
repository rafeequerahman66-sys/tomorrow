"use client";

import * as React from "react";
import { Droplet } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { parse, shiftStr } from "@/lib/dates";
import { RingProgress } from "@/components/RingProgress";

export function WaterView() {
  const store = useStore();
  const { db, ui, addWater, setGoal } = store;
  const today = store.todayStr();

  const waterT = db.water[today] || 0;
  const goalL = db.waterGoal / 1000;
  const wpct = Math.min(1, waterT / db.waterGoal);
  const todayL = (waterT / 1000).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  const reached = waterT >= db.waterGoal;
  const goalInput = ui.goalInput !== undefined ? ui.goalInput : String(goalL);

  const buttons: [number, string][] = [
    [250, "+250ml"],
    [500, "+500ml"],
    [1000, "+1L"],
  ];

  const wmax = Math.max(db.waterGoal, ...Object.values(db.water), 1000);
  const history = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const ds = shiftStr(today, -n);
    const amt = db.water[ds] || 0;
    const h = Math.max(5, (amt / wmax) * 88);
    return {
      label: n === 0 ? "Today" : parse(ds).toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
      amt: amt / 1000 + "L",
      h,
      strong: amt >= db.waterGoal,
    };
  });

  return (
    <div>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Water</h1>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Stay hydrated. Resets every morning.</div>

      <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap", marginTop: 28 }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 24, padding: "30px 36px", boxShadow: "var(--shadow)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <RingProgress
            size={188}
            stroke={13}
            progress={wpct}
            gradientId="water-gradient"
            gradientStops={[
              { offset: "0", color: "#7dd3fc" },
              { offset: "1", color: "#0ea5e9" },
            ]}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ color: "#0ea5e9", marginBottom: 2 }}><Droplet size={30} /></div>
              <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-.02em" }}>
                {todayL}
                <span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 500 }}>L</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>of {goalL}L goal</div>
            </div>
          </RingProgress>
          {reached && (
            <div style={{ marginTop: 16, fontSize: 13, fontWeight: 600, color: "#0ea5e9", display: "flex", alignItems: "center", gap: 6 }}>
              🎉 Goal reached — nice!
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 240, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {buttons.map(([ml, label]) => (
              <button
                key={ml}
                className="water-btn"
                onClick={() => addWater(ml)}
                style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 10px", boxShadow: "var(--shadow)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontWeight: 600, color: "#0ea5e9", transition: "all .15s" }}
              >
                <Droplet size={20} />
                <span style={{ fontSize: 15 }}>{label}</span>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => addWater(-250)} style={{ flex: 1, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: 11, fontSize: 13, fontWeight: 550, color: "var(--text2)" }}>
              Undo last
            </button>
            <div style={{ flex: 1.4, display: "flex", alignItems: "center", gap: 8, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "0 12px" }}>
              <span style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 550 }}>Goal</span>
              <input
                type="number"
                step="0.5"
                value={goalInput}
                onChange={(e) => setGoal(e.target.value)}
                style={{ flex: 1, border: "none", background: "none", textAlign: "right", fontWeight: 600, fontSize: 14 }}
              />
              <span style={{ fontSize: 12.5, color: "var(--muted)" }}>L</span>
            </div>
          </div>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 18, boxShadow: "var(--shadow)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Last 7 days</div>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8, height: 96 }}>
              {history.map((d, i) => (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, height: "100%", justifyContent: "flex-end" }}>
                  <div
                    title={d.amt}
                    style={{ height: d.h, width: "100%", maxWidth: 26, borderRadius: "7px 7px 3px 3px", background: d.strong ? "#0ea5e9" : "#7dd3fc", transition: "height .3s" }}
                  />
                  <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
