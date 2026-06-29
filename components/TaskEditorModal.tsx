"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/contexts/StoreProvider";
import { CATS, PRIS } from "@/lib/constants";
import type { CategoryKey, Priority } from "@/lib/types";

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  padding: "13px 15px",
  fontSize: 15.5,
  fontWeight: 550,
};
const areaStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  padding: "11px 15px",
  fontSize: 13.5,
  marginTop: 10,
  minHeight: 60,
};
const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  margin: "18px 0 8px",
};
const segBtn = (on: boolean): React.CSSProperties => ({
  padding: "7px 16px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: on ? 600 : 500,
  background: on ? "var(--surface)" : "transparent",
  color: on ? "var(--text)" : "var(--muted)",
  boxShadow: on ? "var(--shadow)" : "none",
});

export function TaskEditorModal() {
  const { ui, patchDraft, saveDraft, closeEditor, deleteFromEditor } = useStore();
  const d = ui.draft;

  return (
    <Modal
      open={ui.editorOpen}
      onClose={closeEditor}
      title={d?.id ? "Edit task" : "New task"}
    >
      {d && (
        <>
          <input
            value={d.title}
            onChange={(e) => patchDraft({ title: e.target.value })}
            placeholder="Task title"
            autoFocus
            style={inputStyle}
          />
          <textarea
            value={d.desc}
            onChange={(e) => patchDraft({ desc: e.target.value })}
            placeholder="Description (optional)"
            style={areaStyle}
          />

          <div style={labelStyle}>Priority</div>
          <div style={{ display: "flex", gap: 8 }}>
            {(Object.entries(PRIS) as [Priority, (typeof PRIS)[Priority]][]).map(
              ([k, v]) => {
                const on = d.priority === k;
                return (
                  <button
                    key={k}
                    onClick={() => patchDraft({ priority: k })}
                    style={{
                      flex: 1,
                      padding: 10,
                      borderRadius: 11,
                      fontSize: 13,
                      fontWeight: 600,
                      border: "1px solid " + (on ? v.color : "var(--border)"),
                      background: on ? v.color + "1a" : "var(--surface2)",
                      color: on ? v.color : "var(--text2)",
                    }}
                  >
                    {v.label}
                  </button>
                );
              }
            )}
          </div>

          <div style={labelStyle}>Category</div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {(Object.entries(CATS) as [CategoryKey, (typeof CATS)[CategoryKey]][]).map(
              ([k, v]) => {
                const on = d.category === k;
                return (
                  <button
                    key={k}
                    onClick={() => patchDraft({ category: k })}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 9,
                      fontSize: 12.5,
                      fontWeight: 600,
                      border: "1px solid " + (on ? v.color : "var(--border)"),
                      background: on ? v.soft : "var(--surface2)",
                      color: on ? v.color : "var(--text2)",
                    }}
                  >
                    {v.label}
                  </button>
                );
              }
            )}
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
            <div style={{ flex: 1 }}>
              <div style={{ ...labelStyle, margin: "0 0 8px" }}>Due time</div>
              <input
                type="time"
                value={d.dueTime}
                onChange={(e) => patchDraft({ dueTime: e.target.value })}
                style={{
                  width: "100%",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: 11,
                  padding: "10px 13px",
                  fontSize: 14,
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ ...labelStyle, margin: "0 0 8px" }}>Day</div>
              <div
                style={{
                  display: "flex",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: 11,
                  padding: 3,
                }}
              >
                <button onClick={() => patchDraft({ day: "today" })} style={{ ...segBtn(d.day === "today"), flex: 1 }}>
                  Today
                </button>
                <button onClick={() => patchDraft({ day: "tomorrow" })} style={{ ...segBtn(d.day === "tomorrow"), flex: 1 }}>
                  Tomorrow
                </button>
              </div>
            </div>
          </div>

          <textarea
            value={d.notes}
            onChange={(e) => patchDraft({ notes: e.target.value })}
            placeholder="Notes…"
            style={{ ...areaStyle, fontSize: 13, marginTop: 16, minHeight: 64 }}
          />

          <div style={{ display: "flex", gap: 10, marginTop: 20, alignItems: "center" }}>
            {d.id && (
              <button
                onClick={deleteFromEditor}
                style={{
                  color: "#ef4444",
                  fontSize: 13.5,
                  fontWeight: 550,
                  padding: "11px 14px",
                  borderRadius: 11,
                }}
              >
                Delete
              </button>
            )}
            <div style={{ flex: 1 }} />
            <button
              onClick={closeEditor}
              style={{
                fontSize: 14,
                fontWeight: 550,
                color: "var(--text2)",
                padding: "11px 18px",
                borderRadius: 12,
                background: "var(--surface2)",
              }}
            >
              Cancel
            </button>
            <button
              onClick={saveDraft}
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#fff",
                background: "var(--accent)",
                padding: "11px 24px",
                borderRadius: 12,
                boxShadow: "0 4px 12px var(--accent-soft)",
              }}
            >
              Save
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
