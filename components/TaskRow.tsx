"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { GripVertical, Pencil, Trash2, ChevronRight, ChevronDown, Clock, FileText, Check } from "lucide-react";
import { useStore } from "@/contexts/StoreProvider";
import { CATS, PRIS } from "@/lib/constants";
import { dueLabel } from "@/lib/dates";
import type { Task } from "@/lib/types";

export function TaskRow({ task }: { task: Task }) {
  const store = useStore();
  const { ui, toggleTask, deleteTask, openEdit, toggleNotes, setNotes, reorder, dragRef } = store;
  const cat = CATS[task.category] || CATS.other;
  const pri = PRIS[task.priority] || PRIS.medium;
  const open = !!ui.expanded[task.id];

  return (
    <div
      className="tmrw-row"
      draggable
      onDragStart={() => {
        dragRef.current = task.id;
      }}
      onDragEnter={() => {
        if (dragRef.current && dragRef.current !== task.id) reorder(dragRef.current, task.id);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
      onDragEnd={() => {
        dragRef.current = null;
      }}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 15,
        padding: "14px 15px",
        boxShadow: "var(--shadow)",
        transition: "border-color .15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ color: "var(--border2)", cursor: "grab", paddingTop: 2, flex: "none" }}>
          <GripVertical size={16} />
        </span>
        <CheckButton
          completed={task.completed}
          onToggle={(center) => toggleTask(task.id, center)}
        />
        <div style={{ flex: 1, minWidth: 0 }} onClick={(e) => {
          if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
          toggleNotes(task.id);
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: "var(--text)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {task.title}
            </span>
            <span style={{ width: 7, height: 7, borderRadius: "50%", flex: "none", background: pri.color }} title={pri.label} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 5, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: cat.color, background: cat.soft, padding: "2px 9px", borderRadius: 7 }}>
              {cat.label}
            </span>
            {task.dueTime && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11.5, color: "var(--muted)" }}>
                <Clock size={12} />
                {dueLabel(task.dueTime)}
              </span>
            )}
            {task.carried > 0 && (
              <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>↻ carried {task.carried}×</span>
            )}
            {task.notes && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11.5, color: "var(--muted)" }}>
                <FileText size={12} />
                notes
              </span>
            )}
          </div>
          {task.desc && <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 6 }}>{task.desc}</div>}
        </div>
        <div className="tmrw-rowact" style={{ display: "flex", gap: 2, flex: "none" }}>
          <IconBtn title="Edit" onClick={(e) => { e.stopPropagation(); openEdit(task.id); }}>
            <Pencil size={15} />
          </IconBtn>
          <IconBtn title="Notes" onClick={(e) => { e.stopPropagation(); toggleNotes(task.id); }}>
            {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </IconBtn>
          <IconBtn title="Delete" onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}>
            <Trash2 size={15} />
          </IconBtn>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          style={{ margin: "12px 0 2px 34px", paddingLeft: 14, borderLeft: "2px solid var(--border2)", overflow: "hidden" }}
        >
          <textarea
            value={task.notes}
            onChange={(e) => setNotes(task.id, e.target.value)}
            placeholder="Notes, links, bullet points…"
            style={{
              width: "100%",
              minHeight: 74,
              border: "none",
              background: "var(--surface2)",
              borderRadius: 10,
              padding: "11px 13px",
              fontSize: 13,
              lineHeight: 1.55,
            }}
          />
        </motion.div>
      )}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}
    >
      {children}
    </button>
  );
}

export function CheckButton({
  completed,
  onToggle,
  size = 24,
}: {
  completed: boolean;
  onToggle: (center: { x: number; y: number }) => void;
  size?: number;
}) {
  return (
    <button
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onToggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      style={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: 8,
        border: "2px solid " + (completed ? "var(--accent)" : "var(--border2)"),
        background: completed ? "var(--accent)" : "transparent",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 1,
        transition: "all .2s",
        animation: completed ? "tmrw-pop .4s" : "none",
      }}
      aria-pressed={completed}
      aria-label={completed ? "Mark incomplete" : "Mark complete"}
    >
      {completed && <Check size={size * 0.55} strokeWidth={3} />}
    </button>
  );
}
