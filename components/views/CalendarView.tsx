"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { EVENT_CATS } from "@/lib/constants";
import { compactTime, dueLabel, fmt, minutes, parse, shiftStr } from "@/lib/dates";
import type { CalEvent } from "@/lib/types";

const HSTART = 6;
const HEND = 23;
const HPX = 48;

const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
});

const navBtn: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 9,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--surface2)",
  color: "var(--text2)",
};

function hourLabels() {
  const arr: string[] = [];
  for (let h = HSTART; h <= HEND; h++) {
    const ap = h < 12 ? "AM" : "PM";
    let hh = h % 12;
    if (hh === 0) hh = 12;
    arr.push(hh + " " + ap);
  }
  return arr;
}

export function CalendarView() {
  const store = useStore();
  const { ui, setUI, db, calNav, eventsOn, eventColor, openNewEvent, openEditEvent, moveEvent, evDragRef } = store;
  const today = store.todayStr();
  const calV = ui.calView;
  const cur = ui.calCursor;
  const curD = parse(cur);

  let calTitle = "";
  if (calV === "month") {
    calTitle = curD.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  } else if (calV === "week") {
    const ws = shiftStr(cur, -curD.getDay());
    const a = parse(ws);
    const b = parse(shiftStr(ws, 6));
    calTitle =
      a.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
      " – " +
      b.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } else {
    calTitle = curD.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }

  const hours = hourLabels();

  const blockStyle = (e: CalEvent): React.CSSProperties => {
    const col = eventColor(e);
    const soft = EVENT_CATS[e.category]?.soft || "var(--surface2)";
    const top = Math.max(0, ((minutes(e.start) - HSTART * 60) / 60) * HPX);
    const hgt = Math.max(24, ((minutes(e.end) - minutes(e.start)) / 60) * HPX);
    return {
      position: "absolute",
      top,
      height: hgt,
      left: 3,
      right: 3,
      background: soft,
      borderLeft: "3px solid " + col,
      borderRadius: 7,
      padding: "4px 8px",
      overflow: "hidden",
      cursor: "pointer",
      zIndex: 2,
    };
  };

  const onColDrop = (ds: string) => {
    if (evDragRef.current) {
      moveEvent(evDragRef.current, ds);
      evDragRef.current = null;
    }
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>Calendar</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <button onClick={() => calNav(-1)} style={navBtn} aria-label="Previous"><ChevronLeft size={17} /></button>
            <button onClick={() => setUI({ calCursor: today })} style={{ ...navBtn, width: "auto", padding: "0 14px", fontSize: 12.5, fontWeight: 600 }}>Today</button>
            <button onClick={() => calNav(1)} style={navBtn} aria-label="Next"><ChevronRight size={17} /></button>
          </div>
          <div style={{ fontSize: 18, fontWeight: 620, letterSpacing: "-.01em" }}>{calTitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 11, padding: 3 }}>
            <button onClick={() => setUI({ calView: "month" })} style={segBtn(calV === "month")}>Month</button>
            <button onClick={() => setUI({ calView: "week" })} style={segBtn(calV === "week")}>Week</button>
            <button onClick={() => setUI({ calView: "day" })} style={segBtn(calV === "day")}>Day</button>
          </div>
          <button
            onClick={() => openNewEvent(calV === "day" ? cur : today)}
            style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--accent)", color: "#fff", fontWeight: 600, fontSize: 13.5, padding: "9px 16px", borderRadius: 11, boxShadow: "0 4px 12px var(--accent-soft)" }}
          >
            <Plus size={16} />Event
          </button>
        </div>
      </div>

      {/* MONTH */}
      {calV === "month" && (
        <MonthGrid
          cur={cur}
          today={today}
          eventsOn={eventsOn}
          eventColor={eventColor}
          openNewEvent={openNewEvent}
          openEditEvent={openEditEvent}
          onColDrop={onColDrop}
          evDragRef={evDragRef}
        />
      )}

      {/* WEEK */}
      {calV === "week" && (
        <div style={{ marginTop: 18, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, boxShadow: "var(--shadow)", overflow: "hidden" }}>
          <div style={{ display: "flex", borderBottom: "1px solid var(--border)" }}>
            <div style={{ width: 56, flex: "none" }} />
            {weekDates(cur).map((ds) => {
              const dd = parse(ds);
              const isToday = ds === today;
              return (
                <div key={ds} style={{ flex: 1, textAlign: "center", padding: "9px 2px", borderLeft: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>{dd.toLocaleDateString("en-US", { weekday: "short" })}</div>
                  <div style={isToday ? { display: "inline-flex", width: 24, height: 24, borderRadius: "50%", background: "var(--accent)", color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, marginTop: 3 } : { fontSize: 14, fontWeight: 600, marginTop: 3, color: "var(--text)" }}>
                    {dd.getDate()}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", maxHeight: 540, overflowY: "auto" }}>
            <div style={{ width: 56, flex: "none" }}>
              {hours.map((h, i) => (
                <div key={i} style={{ height: HPX, fontSize: 10, color: "var(--muted)", textAlign: "right", padding: "1px 7px 0 0", borderTop: "1px solid var(--border)" }}>{h}</div>
              ))}
            </div>
            {weekDates(cur).map((ds) => (
              <div
                key={ds}
                style={{ flex: 1, position: "relative", borderLeft: "1px solid var(--border)" }}
                onClick={() => openNewEvent(ds)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onColDrop(ds)}
              >
                {hours.map((_, i) => (
                  <div key={i} style={{ height: HPX, borderTop: "1px solid var(--border)" }} />
                ))}
                {eventsOn(ds).map((e) => (
                  <div key={e.id} draggable onDragStart={() => { evDragRef.current = e.id; }} onClick={(ev) => { ev.stopPropagation(); openEditEvent(e.id); }} style={blockStyle(e)}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: eventColor(e), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DAY */}
      {calV === "day" && (
        <div style={{ marginTop: 18, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, boxShadow: "var(--shadow)", overflow: "hidden" }}>
          <div style={{ display: "flex", maxHeight: 560, overflowY: "auto" }}>
            <div style={{ width: 64, flex: "none" }}>
              {hours.map((h, i) => (
                <div key={i} style={{ height: HPX, fontSize: 10.5, color: "var(--muted)", textAlign: "right", padding: "1px 9px 0 0", borderTop: "1px solid var(--border)" }}>{h}</div>
              ))}
            </div>
            <div style={{ flex: 1, position: "relative" }} onClick={() => openNewEvent(cur)}>
              {hours.map((_, i) => (
                <div key={i} style={{ height: HPX, borderTop: "1px solid var(--border)" }} />
              ))}
              {eventsOn(cur).map((e) => (
                <div key={e.id} draggable onDragStart={() => { evDragRef.current = e.id; }} onClick={(ev) => { ev.stopPropagation(); openEditEvent(e.id); }} style={blockStyle(e)}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: eventColor(e), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</div>
                  <div style={{ fontSize: 10, fontWeight: 500, color: eventColor(e), opacity: 0.85, marginTop: 1 }}>{dueLabel(e.start)} – {dueLabel(e.end)}</div>
                </div>
              ))}
              {eventsOn(cur).length === 0 && (
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 60, color: "var(--muted)", fontSize: 13, pointerEvents: "none" }}>
                  No events — click anywhere to add one.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function weekDates(cur: string): string[] {
  const curD = parse(cur);
  const ws = shiftStr(cur, -curD.getDay());
  return [...Array(7)].map((_, i) => shiftStr(ws, i));
}

function MonthGrid({
  cur,
  today,
  eventsOn,
  eventColor,
  openNewEvent,
  openEditEvent,
  onColDrop,
  evDragRef,
}: {
  cur: string;
  today: string;
  eventsOn: (ds: string) => CalEvent[];
  eventColor: (e: CalEvent) => string;
  openNewEvent: (ds?: string) => void;
  openEditEvent: (id: string) => void;
  onColDrop: (ds: string) => void;
  evDragRef: React.MutableRefObject<string | null>;
}) {
  const curD = parse(cur);
  const y = curD.getFullYear();
  const mo = curD.getMonth();
  const startDow = new Date(y, mo, 1).getDay();
  const dim = new Date(y, mo + 1, 0).getDate();
  const weeks = Math.ceil((startDow + dim) / 7);
  const cells = weeks * 7;
  const gridStart = fmt(new Date(y, mo, 1 - startDow));
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div style={{ marginTop: 20, border: "1px solid var(--border)", borderRadius: 18, overflow: "hidden", background: "var(--surface)", boxShadow: "var(--shadow)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
        {weekdays.map((w) => (
          <div key={w} style={{ padding: "10px 8px", textAlign: "center", fontSize: 11.5, fontWeight: 600, color: "var(--muted)", borderBottom: "1px solid var(--border)" }}>{w}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
        {[...Array(cells)].map((_, i) => {
          const ds = shiftStr(gridStart, i);
          const dd = parse(ds);
          const inMonth = dd.getMonth() === mo;
          const isToday = ds === today;
          const evs = eventsOn(ds);
          const shown = evs.slice(0, 3);
          const moreCount = evs.length > 3 ? evs.length - 3 : null;
          return (
            <div
              key={i}
              onClick={() => openNewEvent(ds)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onColDrop(ds)}
              style={{ minHeight: 96, padding: "6px 6px 4px", borderRight: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: inMonth ? "var(--surface)" : "var(--surface2)", cursor: "pointer", overflow: "hidden" }}
            >
              <div style={isToday ? { width: 22, height: 22, borderRadius: "50%", background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 } : { fontSize: 12.5, fontWeight: 600, color: inMonth ? "var(--text2)" : "var(--muted)", padding: "2px 4px" }}>
                {dd.getDate()}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 4 }}>
                {shown.map((e) => {
                  const col = eventColor(e);
                  const soft = EVENT_CATS[e.category]?.soft || "var(--surface2)";
                  return (
                    <div
                      key={e.id}
                      draggable
                      onDragStart={() => { evDragRef.current = e.id; }}
                      onClick={(ev) => { ev.stopPropagation(); openEditEvent(e.id); }}
                      title={e.title}
                      style={{ fontSize: 10.5, fontWeight: 600, color: col, background: soft, borderLeft: "3px solid " + col, borderRadius: 5, padding: "2px 6px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", cursor: "pointer" }}
                    >
                      {(e.start ? compactTime(e.start) + " " : "") + e.title}
                    </div>
                  );
                })}
                {moreCount && <div style={{ fontSize: 10.5, color: "var(--muted)", fontWeight: 600, paddingLeft: 3 }}>+{moreCount} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
