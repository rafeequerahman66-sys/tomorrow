import type {
  CategoryKey,
  EventCategory,
  Priority,
} from "./types";

export const CATS: Record<
  CategoryKey,
  { label: string; color: string; soft: string }
> = {
  work: { label: "Work", color: "#3b82f6", soft: "#eef4ff" },
  personal: { label: "Personal", color: "#8b5cf6", soft: "#f3effe" },
  health: { label: "Health", color: "#22c55e", soft: "#ecfbf0" },
  learning: { label: "Learning", color: "#f59e0b", soft: "#fff6e6" },
  shopping: { label: "Shopping", color: "#ec4899", soft: "#fdeef6" },
  fitness: { label: "Fitness", color: "#ef4444", soft: "#fdeeee" },
  other: { label: "Other", color: "#94a3b8", soft: "#f1f4f7" },
};

export const PRIS: Record<Priority, { label: string; color: string }> = {
  high: { label: "High", color: "#ef4444" },
  medium: { label: "Medium", color: "#f97316" },
  low: { label: "Low", color: "#94a3b8" },
};

export const EVENT_CATS: Record<
  EventCategory,
  { label: string; emoji: string; color: string; soft: string }
> = {
  work: { label: "Work", emoji: "💼", color: "#3b82f6", soft: "#eef4ff" },
  meeting: { label: "Meeting", emoji: "📅", color: "#8b5cf6", soft: "#f3effe" },
  deadline: { label: "Deadline", emoji: "🎯", color: "#ef4444", soft: "#fdeeee" },
  learning: { label: "Learning", emoji: "📚", color: "#f59e0b", soft: "#fff6e6" },
  health: { label: "Health", emoji: "🏃", color: "#22c55e", soft: "#ecfbf0" },
  personal: { label: "Personal", emoji: "👥", color: "#ec4899", soft: "#fdeef6" },
  travel: { label: "Travel", emoji: "✈️", color: "#06b6d4", soft: "#e6fafe" },
  event: { label: "Event", emoji: "🎉", color: "#f97316", soft: "#fff2e7" },
};

export const PALETTE = [
  "#3b82f6",
  "#8b5cf6",
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#ec4899",
  "#06b6d4",
  "#f97316",
];

export const QUOTES = [
  "Small steps every day add up to big results.",
  "Plan tomorrow tonight, win the morning.",
  "Done is better than perfect.",
  "Focus on progress, not perfection.",
  "The secret of getting ahead is getting started.",
  "A calm mind makes a clear list.",
  "One task at a time is how mountains move.",
  "Slow is smooth, and smooth is fast.",
  "Your future self is watching — make them proud.",
  "Tend to today; tomorrow takes care of itself.",
  "Start where you are, use what you have.",
  "Discipline is choosing what you want most.",
  "Momentum loves a finished task.",
  "Less hurry, more focus.",
];

export const HABIT_PALETTE: [string, string][] = [
  ["#0ea5e9", "#e9f6ff"],
  ["#8b5cf6", "#f3effe"],
  ["#22c55e", "#ecfbf0"],
  ["#f59e0b", "#fff6e6"],
  ["#ef4444", "#fdeeee"],
  ["#ec4899", "#fdeef6"],
];

export const STORAGE_KEY = "tomorrow.app.v1";
