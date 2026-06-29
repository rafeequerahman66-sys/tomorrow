"use client";

import * as React from "react";
import { Droplet } from "lucide-react";
import { Smile, Meh, Frown, Flame } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { CATS, PRIS, EVENT_CATS, QUOTES } from "@/lib/constants";
import { dueLabel, parse, relDate, shiftStr } from "@/lib/dates";
import { RingProgress } from "@/components/RingProgress";
import type { Mood } from "@/lib/types";

const card: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 18,
  boxShadow: "var(--shadow)",
};

const MOODS: [Mood, React.ComponentType<{ size?: number }>, string][] = [
  ["happy", Smile, "#22c55e"],
  ["neutral", Meh, "#f59e0b"],
  ["sad", Frown, "#ef4444"],
];

export function Dashboard() {
  const store = useStore();
  const { db, setView, eventsOn, eventColor, upcomingEvents, currentStreak, dayDone, setMood } = store;
  const today = store.todayStr();
  const tom = store.tomorrowStr();
  const now = store.now();

  const hr = now.getHours();
  const greeting = "Good " + (hr < 12 ? "morning" : hr < 18 ? "afternoon" : "evening") + ".";
  const dateLong = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const quote = QUOTES[Math.floor((parse(today).getTime() / 86400000) % QUOTES.length)];

  const totalTom = db.tasks.filter((t) => t.scheduledDate === tom);
  const tomPending = totalTom.filter((t) => !t.completed);
  const doneToday = dayDone(today);
  const remainToday = db.tasks.filter((t) => !t.completed && t.scheduledDate === today).length;
  const denom = doneToday + remainToday;
  const pct = denom ? Math.round((doneToday / denom) * 100) : 0;
  const streak = currentStreak();
  const waterT = db.water[today] || 0;
  const waterL = (waterT / 1000).toFixed(2).replace(/0$/, "");

  const todaySchedule = eventsOn(today);
  const weekStart = shiftStr(today, -now.getDay());
  let weekEvents = 0;
  for (let i = 0; i < 7; i++) weekEvents += eventsOn(shiftStr(weekStart, i)).length;

  const upMeetings = upcomingEvents(8, (e) => e.category === "meeting" || e.category === "work", 4);
  const upDeadlines = upcomingEvents(21, (e) => e.category === "deadline", 4);
  const moodToday = db.moods[today];

  return (
    <div>
      <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 550, letterSpacing: ".01em" }}>{dateLong}</div>
      <h1 style={{ fontSize: 34, fontWeight: 680, letterSpacing: "-.03em", margin: "6px 0 0" }}>{greeting}</h1>
      <p style={{ fontSize: 16, color: "var(--text2)", margin: "8px 0 0", maxWidth: 560 }}>{quote}</p>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 30 }} className="dash-stats">
        <div style={{ ...card, padding: 18 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 550 }}>Tomorrow</div>
          <div style={{ fontSize: 28, fontWeight: 680, letterSpacing: "-.02em", marginTop: 6 }}>{totalTom.length}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>tasks planned</div>
        </div>
        <div style={{ ...card, padding: 18 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 550 }}>Done today</div>
          <div style={{ fontSize: 28, fontWeight: 680, letterSpacing: "-.02em", marginTop: 6, color: "var(--accent)" }}>{doneToday}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{remainToday} remaining</div>
        </div>
        <div style={{ ...card, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--muted)", fontWeight: 550 }}>
            <Flame size={13} />
            <span>Streak</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 680, letterSpacing: "-.02em", marginTop: 6 }}>{streak}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{streak === 1 ? "day" : "days"} in a row</div>
        </div>
        <div style={{ ...card, padding: 18 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 550 }}>Completion</div>
          <div style={{ fontSize: 28, fontWeight: 680, letterSpacing: "-.02em", marginTop: 6 }}>{pct}%</div>
          <div style={{ height: 6, borderRadius: 6, background: "var(--surface3)", marginTop: 9, overflow: "hidden" }}>
            <div style={{ height: "100%", width: pct + "%", background: "var(--accent)", borderRadius: 6, transition: "width .4s" }} />
          </div>
        </div>
      </div>

      {/* Row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, marginTop: 14 }} className="dash-row">
        <div style={{ ...card, padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 620 }}>Up next tomorrow</div>
            <button onClick={() => setView("tasks")} style={{ fontSize: 12.5, color: "var(--accent)", fontWeight: 600 }}>Open list →</button>
          </div>
          {tomPending.slice(0, 4).map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderTop: "1px solid var(--border)" }}>
              <span style={{ width: 9, height: 9, borderRadius: "50%", flex: "none", background: PRIS[t.priority].color }} />
              <span style={{ flex: 1, fontSize: 14 }}>{t.title}</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: CATS[t.category].color }}>{CATS[t.category].label}</span>
              {t.dueTime && <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{dueLabel(t.dueTime)}</span>}
            </div>
          ))}
          {tomPending.length === 0 && (
            <div style={{ fontSize: 13, color: "var(--muted)", padding: "14px 0" }}>
              Nothing planned yet — add your first task for tomorrow.
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...card, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16 }}>
            <RingProgress size={64} stroke={7} progress={Math.min(1, waterT / db.waterGoal)} color="#38bdf8">
              <span style={{ color: "#38bdf8" }}><Droplet size={22} /></span>
            </RingProgress>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Water</div>
              <div style={{ fontSize: 20, fontWeight: 680, letterSpacing: "-.02em", marginTop: 2 }}>
                {waterL}
                <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500 }}> / {db.waterGoal / 1000}L</span>
              </div>
              <button onClick={() => setView("water")} style={{ fontSize: 12, color: "#0ea5e9", fontWeight: 600, marginTop: 3 }}>Track →</button>
            </div>
          </div>
          <div style={{ ...card, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>How are you feeling?</div>
            <div style={{ display: "flex", gap: 10 }}>
              {MOODS.map(([k, Icon, col]) => {
                const on = moodToday === k;
                return (
                  <button
                    key={k}
                    onClick={() => setMood(today, k)}
                    title={k}
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 12,
                      borderRadius: 13,
                      border: "1px solid " + (on ? col : "var(--border)"),
                      background: on ? col + "22" : "var(--surface2)",
                      color: on ? col : "var(--muted)",
                      transition: "all .15s",
                    }}
                  >
                    <Icon size={26} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 14, marginTop: 14 }} className="dash-row">
        <div style={{ ...card, padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 620 }}>Today&apos;s schedule</div>
            <button onClick={() => setView("calendar")} style={{ fontSize: 12.5, color: "var(--accent)", fontWeight: 600 }}>Calendar →</button>
          </div>
          {todaySchedule.map((e) => (
            <div
              key={e.id}
              onClick={() => store.openEditEvent(e.id)}
              style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderTop: "1px solid var(--border)", cursor: "pointer" }}
            >
              <span style={{ fontSize: 11.5, fontWeight: 600, color: "var(--muted)", width: 64, flex: "none" }}>{dueLabel(e.start)}</span>
              <span style={{ width: 8, height: 8, borderRadius: "50%", flex: "none", background: eventColor(e) }} />
              <span style={{ flex: 1, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</span>
              <span style={{ fontSize: 14 }}>{EVENT_CATS[e.category]?.emoji}</span>
            </div>
          ))}
          {todaySchedule.length === 0 && (
            <div style={{ fontSize: 13, color: "var(--muted)", padding: "14px 0" }}>No events today — enjoy the open space.</div>
          )}
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 10, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            {weekEvents} events this week
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...card, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Upcoming meetings</div>
            {upMeetings.map(({ e, ds }, i) => (
              <div key={e.id + ds + i} onClick={() => store.openEditEvent(e.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 0", cursor: "pointer" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", flex: "none", background: eventColor(e) }} />
                <span style={{ flex: 1, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</span>
                <span style={{ fontSize: 11, color: "var(--muted)", flex: "none" }}>{relDate(ds, db.simOffset) + " · " + dueLabel(e.start)}</span>
              </div>
            ))}
            {upMeetings.length === 0 && <div style={{ fontSize: 12.5, color: "var(--muted)", padding: "5px 0" }}>Nothing scheduled.</div>}
          </div>
          <div style={{ ...card, padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444" }} />
              Upcoming deadlines
            </div>
            {upDeadlines.map(({ e, ds }, i) => (
              <div key={e.id + ds + i} onClick={() => store.openEditEvent(e.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 0", cursor: "pointer" }}>
                <span style={{ flex: 1, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</span>
                <span style={{ fontSize: 11, color: "#ef4444", fontWeight: 600, flex: "none" }}>{relDate(ds, db.simOffset) + " · " + dueLabel(e.start)}</span>
              </div>
            ))}
            {upDeadlines.length === 0 && <div style={{ fontSize: 12.5, color: "var(--muted)", padding: "5px 0" }}>No deadlines ahead.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
