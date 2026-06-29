"use client";

import * as React from "react";
import { useStore } from "@/contexts/StoreProvider";
import { CATS } from "@/lib/constants";
import { parse, shiftStr } from "@/lib/dates";
import type { CategoryKey } from "@/lib/types";

export function StatsView() {
  const store = useStore();
  const { db, dayDone, longestStreak } = store;
  const today = store.todayStr();

  const last = (n: number) => [...Array(n)].map((_, i) => shiftStr(today, -(n - 1 - i)));
  const w7 = last(7);
  const w30 = last(30);

  const sched30 = db.tasks.filter(
    (t) => w30.includes(t.scheduledDate) || (t.completedAt && w30.includes(t.completedAt))
  );
  const done30 = db.tasks.filter((t) => t.completed && t.completedAt && w30.includes(t.completedAt)).length;
  const w7sched = db.tasks.filter(
    (t) => w7.includes(t.scheduledDate) || (t.completedAt && w7.includes(t.completedAt))
  );
  const done7 = db.tasks.filter((t) => t.completed && t.completedAt && w7.includes(t.completedAt)).length;
  const weekRate = w7sched.length ? Math.round((done7 / w7sched.length) * 100) : 0;
  const monthRate = sched30.length ? Math.round((done30 / sched30.length) * 100) : 0;
  const doneToday = dayDone(today);

  const statCards = [
    { label: "Done today", value: String(doneToday), color: "var(--accent)" },
    { label: "Weekly rate", value: weekRate + "%", color: "var(--text)" },
    { label: "Monthly rate", value: monthRate + "%", color: "var(--text)" },
    { label: "Longest streak", value: longestStreak() + "d", color: "var(--text)" },
    { label: "Avg / day", value: (done30 / 30).toFixed(1), color: "var(--text)" },
  ];

  const wbMax = Math.max(1, ...w7.map((d) => dayDone(d)));
  const weekBars = w7.map((d) => {
    const v = dayDone(d);
    return {
      value: v,
      label: d === today ? "Today" : parse(d).toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
      h: Math.max(5, (v / wbMax) * 100),
      today: d === today,
    };
  });

  const catCount: Record<string, number> = {};
  db.tasks.filter((t) => t.completed).forEach((t) => {
    catCount[t.category] = (catCount[t.category] || 0) + 1;
  });
  const ccMax = Math.max(1, ...Object.values(catCount));
  const catStats = (Object.entries(CATS) as [CategoryKey, (typeof CATS)[CategoryKey]][])
    .filter(([k]) => catCount[k])
    .sort((a, b) => catCount[b[0]] - catCount[a[0]])
    .map(([k, v]) => ({ label: v.label, count: catCount[k], color: v.color, w: Math.round((catCount[k] / ccMax) * 100) }));

  return (
    <div>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Statistics</h1>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Your productivity at a glance.</div>

      <div className="stats-cards" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12, marginTop: 26 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 16, boxShadow: "var(--shadow)" }}>
            <div style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 550, lineHeight: 1.3 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-.02em", marginTop: 8, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="stats-charts" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 14 }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 22, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 14, fontWeight: 620, marginBottom: 20 }}>Tasks completed · 7 days</div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10, height: 130 }}>
            {weekBars.map((b, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end" }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text2)" }}>{b.value}</span>
                <div style={{ height: b.h, width: "100%", maxWidth: 30, borderRadius: "8px 8px 4px 4px", background: b.today ? "var(--accent)" : "var(--border2)" }} />
                <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 22, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 14, fontWeight: 620, marginBottom: 20 }}>By category</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {catStats.map((c, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
                  <span style={{ fontWeight: 550 }}>{c.label}</span>
                  <span style={{ color: "var(--muted)" }}>{c.count}</span>
                </div>
                <div style={{ height: 8, borderRadius: 8, background: "var(--surface3)", overflow: "hidden" }}>
                  <div style={{ width: c.w + "%", height: "100%", borderRadius: 8, background: c.color }} />
                </div>
              </div>
            ))}
            {catStats.length === 0 && <div style={{ fontSize: 13, color: "var(--muted)" }}>Complete some tasks to see category stats.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
