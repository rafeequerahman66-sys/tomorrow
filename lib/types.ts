export type CategoryKey =
  | "work"
  | "personal"
  | "health"
  | "learning"
  | "shopping"
  | "fitness"
  | "other";

export type Priority = "high" | "medium" | "low";

export type Task = {
  id: string;
  title: string;
  desc: string;
  notes: string;
  priority: Priority;
  category: CategoryKey;
  dueTime: string; // "HH:MM" or ""
  scheduledDate: string; // "YYYY-MM-DD"
  completed: boolean;
  completedAt: string | null; // date string
  createdAt: number;
  carried: number; // times rolled forward
};

export type EventCategory =
  | "work"
  | "meeting"
  | "deadline"
  | "learning"
  | "health"
  | "personal"
  | "travel"
  | "event";

export type Recurrence = "none" | "daily" | "weekly" | "monthly";

export type Reminder = "none" | "0" | "10" | "30" | "60" | "1440";

export type CalEvent = {
  id: string;
  title: string;
  desc: string;
  date: string; // "YYYY-MM-DD" (anchor date)
  start: string; // "HH:MM"
  end: string; // "HH:MM"
  category: EventCategory;
  priority: Priority;
  color: string; // "" = auto from category
  notes: string;
  reminder: Reminder | string;
  recurring: Recurrence;
};

export type Mood = "happy" | "neutral" | "sad";

export type Habit = {
  id: string;
  name: string;
  icon: string;
  color: string;
  soft: string;
  done: Record<string, number>; // dateStr -> 1
};

export type NotifSettings = {
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
};

export type Settings = {
  theme: "light" | "dark";
  muted: boolean;
  notif: NotifSettings;
};

export type DB = {
  simOffset: number;
  tasks: Task[];
  water: Record<string, number>;
  waterGoal: number;
  habits: Habit[];
  moods: Record<string, Mood>;
  journal: Record<string, string>;
  pomoCycles: Record<string, number>;
  events: CalEvent[];
  settings: Settings;
};

export type View =
  | "dashboard"
  | "tasks"
  | "calendar"
  | "water"
  | "stats"
  | "history"
  | "habits"
  | "journal"
  | "focus"
  | "settings";

export type TaskDraft = {
  id: string | null;
  title: string;
  desc: string;
  notes: string;
  priority: Priority;
  category: CategoryKey;
  dueTime: string;
  day: "today" | "tomorrow";
};

export type EventDraft = {
  id: string | null;
  title: string;
  desc: string;
  date: string;
  start: string;
  end: string;
  category: EventCategory;
  priority: Priority;
  color: string;
  notes: string;
  reminder: Reminder | string;
  recurring: Recurrence;
};

export type PomoState = {
  mode: "focus" | "break";
  remaining: number;
  running: boolean;
};
