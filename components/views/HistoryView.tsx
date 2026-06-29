"use client";

import * as React from "react";
import { Search, Trash2 } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { CATS } from "@/lib/constants";
import { relDate } from "@/lib/dates";

export function HistoryView() {
  const store = useStore();
  const { db, ui, setUI, restoreTask, deleteTask } = store;

  const allComp = db.tasks
    .filter((t) => t.completed)
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""));
  const hf = allComp.filter((t) => !ui.histSearch || t.title.toLowerCase().includes(ui.histSearch.toLowerCase()));

  return (
    <div>
      <h1 style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-.03em", margin: 0 }}>History</h1>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Everything you&apos;ve finished. {allComp.length} total.</div>

      <div style={{ display: "flex", alignItems: "center", gap: 9, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 11, padding: "9px 13px", marginTop: 20, maxWidth: 380 }}>
        <span style={{ color: "var(--muted)" }}><Search size={16} /></span>
        <input value={ui.histSearch} onChange={(e) => setUI({ histSearch: e.target.value })} placeholder="Search history…" style={{ flex: 1, border: "none", background: "none", fontSize: 13.5 }} />
      </div>

      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 7 }}>
        {hf.map((t) => {
          const cat = CATS[t.category] || CATS.other;
          return (
            <div
              key={t.id}
              className="tmrw-row"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 15px", display: "flex", alignItems: "center", gap: 13, boxShadow: "var(--shadow)" }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", flex: "none", background: cat.color }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{t.title}</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                  {cat.label} · done {t.completedAt ? relDate(t.completedAt, db.simOffset) : ""}
                </div>
              </div>
              <button className="tmrw-rowact" onClick={() => restoreTask(t.id)} style={{ fontSize: 12, fontWeight: 600, color: "var(--accent)", padding: "6px 10px", borderRadius: 8, background: "var(--accent-soft)" }}>
                Restore
              </button>
              <button className="tmrw-rowact" onClick={() => deleteTask(t.id)} style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
        {hf.length === 0 && <div style={{ textAlign: "center", padding: 50, color: "var(--muted)", fontSize: 14 }}>No completed tasks yet.</div>}
      </div>
    </div>
  );
}
