"use client";

import * as React from "react";
import { PlusCircle, Search, ListChecks, Trash2 } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { CATS, PRIS } from "@/lib/constants";
import { relDate } from "@/lib/dates";
import { TaskRow, CheckButton } from "@/components/TaskRow";
import type { CategoryKey, Priority } from "@/lib/types";

const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 9,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
});

const chip = (on: boolean, color?: string | null): React.CSSProperties => ({
  fontSize: 12,
  fontWeight: on ? 600 : 500,
  padding: "7px 12px",
  borderRadius: 10,
  border: "1px solid " + (on ? color || "var(--accent)" : "var(--border)"),
  background: on ? (color ? color + "1a" : "var(--accent-soft)") : "var(--surface)",
  color: on ? color || "var(--accent)" : "var(--text2)",
});

export function TasksView() {
  const store = useStore();
  const { db, ui, setUI, quickAdd, openNewEditor, toggleTask, deleteTask } = store;
  const today = store.todayStr();
  const tom = store.tomorrowStr();
  const now = store.now();

  const dayDate = ui.dayTab === "today" ? today : tom;
  const dayWord = ui.dayTab === "today" ? "today" : "tomorrow";
  const title = ui.dayTab === "today" ? "Today's tasks" : "Tomorrow's tasks";
  const sub =
    ui.dayTab === "today"
      ? now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
      : "Plan ahead — unfinished tasks roll over automatically.";

  const matchFilter = (t: (typeof db.tasks)[number]) => {
    if (ui.search && !(t.title + " " + t.desc + " " + t.notes).toLowerCase().includes(ui.search.toLowerCase())) return false;
    if (ui.filterCat !== "all" && t.category !== ui.filterCat) return false;
    if (ui.filterPri !== "all" && t.priority !== ui.filterPri) return false;
    return true;
  };

  const dayTasks = db.tasks.filter((t) => t.scheduledDate === dayDate);
  const pend = dayTasks.filter((t) => !t.completed && matchFilter(t));
  const comp = dayTasks.filter((t) => t.completed);

  const anyFilter = ui.search || ui.filterCat !== "all" || ui.filterPri !== "all";
  const emptyTitle = anyFilter ? "No matching tasks" : comp.length > 0 ? "All done — nice work!" : "Nothing here yet";
  const emptySub = anyFilter ? "Try clearing your filters." : "Add a task above to get started.";

  const catFilters: [string, string, string | null][] = [
    ["all", "All", null],
    ...Object.entries(CATS).map(([k, v]) => [k, v.label, v.color] as [string, string, string]),
  ];
  const priFilters: [string, string][] = [
    ["high", "High"],
    ["medium", "Med"],
    ["low", "Low"],
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>{title}</h1>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: 3 }}>
          <button onClick={() => setUI({ dayTab: "today" })} style={segBtn(ui.dayTab === "today")}>Today</button>
          <button onClick={() => setUI({ dayTab: "tomorrow" })} style={segBtn(ui.dayTab === "tomorrow")}>Tomorrow</button>
        </div>
      </div>

      {/* quick add */}
      <div style={{ display: "flex", gap: 9, marginTop: 22 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 13, padding: "0 14px", boxShadow: "var(--shadow)" }}>
          <span style={{ color: "var(--muted)" }}><PlusCircle size={19} /></span>
          <input
            value={ui.quickText}
            onChange={(e) => setUI({ quickText: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") quickAdd(); }}
            placeholder={`Add a task for ${dayWord}…`}
            style={{ flex: 1, border: "none", background: "none", padding: "13px 0", fontSize: 14.5 }}
          />
          <button onClick={openNewEditor} style={{ fontSize: 12, color: "var(--muted)", fontWeight: 550, padding: "4px 8px", borderRadius: 8, background: "var(--surface2)" }}>
            Details
          </button>
        </div>
        <button onClick={quickAdd} style={{ background: "var(--accent)", color: "#fff", fontWeight: 600, fontSize: 14, padding: "0 20px", borderRadius: 13, boxShadow: "0 4px 12px var(--accent-soft)" }}>
          Add
        </button>
      </div>

      {/* filters */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "7px 11px", flex: 1, minWidth: 160 }}>
          <span style={{ color: "var(--muted)" }}><Search size={15} /></span>
          <input value={ui.search} onChange={(e) => setUI({ search: e.target.value })} placeholder="Search tasks…" style={{ flex: 1, border: "none", background: "none", fontSize: 13 }} />
        </div>
        {catFilters.map(([k, label, color]) => (
          <button key={k} onClick={() => setUI({ filterCat: k as "all" | CategoryKey })} style={chip(ui.filterCat === k, color)}>
            {label}
          </button>
        ))}
        {priFilters.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setUI({ filterPri: ui.filterPri === k ? "all" : (k as Priority) })}
            style={chip(ui.filterPri === k, PRIS[k as Priority].color)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* pending list */}
      <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 9 }}>
        {pend.map((t) => (
          <TaskRow key={t.id} task={t} />
        ))}
        {pend.length === 0 && (
          <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--muted)" }}>
            <div style={{ display: "inline-flex", width: 56, height: 56, borderRadius: "50%", background: "var(--surface2)", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <ListChecks size={26} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text2)" }}>{emptyTitle}</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{emptySub}</div>
          </div>
        )}
      </div>

      {/* completed */}
      {comp.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 11 }}>
            Completed · {comp.length}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {comp.map((t) => (
              <div
                key={t.id}
                className="tmrw-row"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "11px 14px", display: "flex", alignItems: "center", gap: 12 }}
              >
                <CheckButton completed onToggle={(c) => toggleTask(t.id, c)} />
                <span style={{ flex: 1, fontSize: 14, color: "var(--muted)", textDecoration: "line-through" }}>{t.title}</span>
                <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.completedAt ? relDate(t.completedAt, db.simOffset) : ""}</span>
                <button className="tmrw-rowact" onClick={() => deleteTask(t.id)} style={{ width: 28, height: 28, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
