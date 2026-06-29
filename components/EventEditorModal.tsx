"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/contexts/StoreProvider";
import { EVENT_CATS, PALETTE, PRIS } from "@/lib/constants";
import type { EventCategory, Priority, Recurrence } from "@/lib/types";

const fieldLabel: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  marginBottom: 7,
};
const smallInput: React.CSSProperties = {
  width: "100%",
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  borderRadius: 11,
  padding: "10px 12px",
  fontSize: 13.5,
};
const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
  flex: 1,
});
const chip = (on: boolean): React.CSSProperties => ({
  fontSize: 12,
  fontWeight: on ? 600 : 500,
  padding: "7px 12px",
  borderRadius: 10,
  border: "1px solid " + (on ? "var(--accent)" : "var(--border)"),
  background: on ? "var(--accent-soft)" : "var(--surface)",
  color: on ? "var(--accent)" : "var(--text2)",
});

const REMINDERS: [string, string][] = [
  ["none", "Off"],
  ["0", "At time"],
  ["10", "10 min"],
  ["30", "30 min"],
  ["60", "1 hr"],
  ["1440", "1 day"],
];
const RECUR: [Recurrence, string][] = [
  ["none", "None"],
  ["daily", "Daily"],
  ["weekly", "Weekly"],
  ["monthly", "Monthly"],
];

export function EventEditorModal() {
  const { ui, patchEv, saveEvent, closeEvEditor, deleteEvent } = useStore();
  const d = ui.evDraft;

  return (
    <Modal
      open={ui.evEditorOpen}
      onClose={closeEvEditor}
      title={d?.id ? "Edit event" : "New event"}
      maxWidth={480}
    >
      {d && (
        <>
          <input
            value={d.title}
            onChange={(e) => patchEv({ title: e.target.value })}
            placeholder="Event title"
            autoFocus
            style={{
              width: "100%",
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "13px 15px",
              fontSize: 15.5,
              fontWeight: 550,
            }}
          />
          <textarea
            value={d.desc}
            onChange={(e) => patchEv({ desc: e.target.value })}
            placeholder="Description (optional)"
            style={{
              width: "100%",
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "11px 15px",
              fontSize: 13.5,
              marginTop: 10,
              minHeight: 52,
            }}
          />

          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <div style={{ flex: 1.3 }}>
              <div style={fieldLabel}>Date</div>
              <input type="date" value={d.date} onChange={(e) => patchEv({ date: e.target.value })} style={smallInput} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={fieldLabel}>Start</div>
              <input type="time" value={d.start} onChange={(e) => patchEv({ start: e.target.value })} style={smallInput} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={fieldLabel}>End</div>
              <input type="time" value={d.end} onChange={(e) => patchEv({ end: e.target.value })} style={smallInput} />
            </div>
          </div>

          <div style={{ ...fieldLabel, margin: "16px 0 8px" }}>Category</div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {(Object.entries(EVENT_CATS) as [EventCategory, (typeof EVENT_CATS)[EventCategory]][]).map(
              ([k, v]) => {
                const on = d.category === k;
                return (
                  <button
                    key={k}
                    onClick={() => patchEv({ category: k })}
                    style={{
                      padding: "7px 11px",
                      borderRadius: 9,
                      fontSize: 12.5,
                      fontWeight: 600,
                      border: "1px solid " + (on ? v.color : "var(--border)"),
                      background: on ? v.soft : "var(--surface2)",
                      color: on ? v.color : "var(--text2)",
                    }}
                  >
                    {v.emoji} {v.label}
                  </button>
                );
              }
            )}
          </div>

          <div style={{ display: "flex", gap: 18, marginTop: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 170 }}>
              <div style={fieldLabel}>Priority</div>
              <div style={{ display: "flex", gap: 7 }}>
                {(Object.entries(PRIS) as [Priority, (typeof PRIS)[Priority]][]).map(([k, v]) => {
                  const on = d.priority === k;
                  return (
                    <button
                      key={k}
                      onClick={() => patchEv({ priority: k })}
                      style={{
                        flex: 1,
                        padding: 9,
                        borderRadius: 10,
                        fontSize: 12.5,
                        fontWeight: 600,
                        border: "1px solid " + (on ? v.color : "var(--border)"),
                        background: on ? v.color + "1a" : "var(--surface2)",
                        color: on ? v.color : "var(--text2)",
                      }}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div style={fieldLabel}>Color label</div>
              <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => patchEv({ color: "" })}
                  style={{
                    padding: "6px 11px",
                    borderRadius: 8,
                    fontSize: 11.5,
                    fontWeight: 600,
                    border: "1px solid " + (!d.color ? "var(--accent)" : "var(--border)"),
                    background: !d.color ? "var(--accent-soft)" : "var(--surface2)",
                    color: !d.color ? "var(--accent)" : "var(--text2)",
                  }}
                >
                  Auto
                </button>
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    onClick={() => patchEv({ color: c })}
                    aria-label={`Color ${c}`}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: c,
                      cursor: "pointer",
                      border: d.color === c ? "2px solid var(--text)" : "2px solid transparent",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <div style={fieldLabel}>Repeat</div>
            <div
              style={{
                display: "flex",
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: 3,
                maxWidth: 340,
              }}
            >
              {RECUR.map(([k, l]) => (
                <button key={k} onClick={() => patchEv({ recurring: k })} style={segBtn((d.recurring || "none") === k)}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div style={{ ...fieldLabel, margin: "16px 0 8px" }}>Reminder</div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {REMINDERS.map(([k, l]) => (
              <button key={k} onClick={() => patchEv({ reminder: k })} style={chip(String(d.reminder) === k)}>
                {l}
              </button>
            ))}
          </div>

          <textarea
            value={d.notes}
            onChange={(e) => patchEv({ notes: e.target.value })}
            placeholder="Notes…"
            style={{
              width: "100%",
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "11px 15px",
              fontSize: 13,
              marginTop: 16,
              minHeight: 58,
            }}
          />

          <div style={{ display: "flex", gap: 10, marginTop: 20, alignItems: "center" }}>
            {d.id && (
              <button
                onClick={deleteEvent}
                style={{ color: "#ef4444", fontSize: 13.5, fontWeight: 550, padding: "11px 14px", borderRadius: 11 }}
              >
                Delete
              </button>
            )}
            <div style={{ flex: 1 }} />
            <button
              onClick={closeEvEditor}
              style={{ fontSize: 14, fontWeight: 550, color: "var(--text2)", padding: "11px 18px", borderRadius: 12, background: "var(--surface2)" }}
            >
              Cancel
            </button>
            <button
              onClick={saveEvent}
              style={{ fontSize: 14, fontWeight: 600, color: "#fff", background: "var(--accent)", padding: "11px 24px", borderRadius: 12, boxShadow: "0 4px 12px var(--accent-soft)" }}
            >
              Save
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
