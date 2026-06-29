import type { CalEvent, DB, Habit, Mood, Task } from "./types";
import { fmt, uid } from "./dates";

function sdFrom(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return fmt(d);
}

export function seedEvents(today: string, sd: (n: number) => string): CalEvent[] {
  const evt = (o: Partial<CalEvent>): CalEvent =>
    Object.assign(
      {
        id: uid(),
        title: "",
        desc: "",
        date: today,
        start: "09:00",
        end: "10:00",
        category: "meeting",
        priority: "medium",
        color: "",
        notes: "",
        reminder: "10",
        recurring: "none",
      } as CalEvent,
      o
    );
  return [
    evt({ title: "Team standup", category: "meeting", start: "09:30", end: "09:45", recurring: "weekly" }),
    evt({ title: "1:1 with Sara", category: "meeting", start: "11:00", end: "11:30" }),
    evt({ title: "Design review", category: "work", start: "14:00", end: "15:00", priority: "high", notes: "Bring the new calendar mocks." }),
    evt({ title: "React course", category: "learning", start: "20:00", end: "21:00", recurring: "daily", color: "#f59e0b" }),
    evt({ title: "Evening gym", category: "health", start: "18:30", end: "19:30", recurring: "weekly" }),
    evt({ title: "Dentist appointment", category: "health", start: "10:00", end: "10:45", date: sd(1) }),
    evt({ title: "Quarterly planning", category: "meeting", start: "13:00", end: "15:00", date: sd(1), priority: "high" }),
    evt({ title: "Focus block: writing", category: "work", start: "15:30", end: "17:00", date: sd(1) }),
    evt({ title: "Project Apollo deadline", category: "deadline", start: "17:00", end: "17:30", date: sd(2), priority: "high" }),
    evt({ title: "Flight to NYC", category: "travel", start: "07:15", end: "10:30", date: sd(3) }),
    evt({ title: "Birthday dinner 🎂", category: "event", start: "19:30", end: "22:00", date: sd(4) }),
    evt({ title: "Pay rent", category: "deadline", start: "09:00", end: "09:15", date: sd(5), recurring: "monthly" }),
  ];
}

export function seed(): DB {
  const mk = (o: Partial<Task>): Task =>
    Object.assign(
      {
        id: uid(),
        title: "",
        desc: "",
        notes: "",
        priority: "medium",
        category: "other",
        dueTime: "",
        scheduledDate: "",
        completed: false,
        createdAt: Date.now(),
        completedAt: null,
        carried: 0,
      } as Task,
      o
    );

  const today = fmt(new Date());
  const tom = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return fmt(d);
  })();
  const sd = sdFrom;

  const tasks: Task[] = [
    mk({
      title: "Finish Q3 planning doc",
      desc: "Outline goals and pull last quarter’s metrics.",
      notes:
        "• Define 3 key objectives\n• Review churn numbers\n• Share draft with team by EOD",
      priority: "high",
      category: "work",
      dueTime: "09:30",
      scheduledDate: tom,
    }),
    mk({ title: "Evening run — 5k", priority: "medium", category: "fitness", dueTime: "18:00", scheduledDate: tom }),
    mk({ title: "Buy groceries", desc: "Veg, oats, almond milk, eggs.", priority: "low", category: "shopping", scheduledDate: tom }),
    mk({ title: "Read chapter 4 of design book", priority: "low", category: "learning", scheduledDate: tom, notes: "Note down the bits on typographic scale." }),
    mk({ title: "Reply to design feedback", priority: "medium", category: "work", dueTime: "11:00", scheduledDate: today }),
    mk({ title: "Call the dentist", priority: "high", category: "health", dueTime: "14:00", scheduledDate: today }),
    mk({ title: "Morning stretch", priority: "low", category: "health", scheduledDate: today, completed: true, completedAt: today }),
  ];

  // history / streak builders for past days
  const past: [string, Task["category"], Task["priority"]][] = [
    ["Ship onboarding fix", "work", "high"],
    ["Inbox to zero", "work", "low"],
    ["Gym session", "fitness", "medium"],
    ["Meditate 10 min", "health", "low"],
    ["Standup notes", "work", "medium"],
    ["Read 20 pages", "learning", "low"],
    ["Meal prep", "health", "medium"],
    ["Pay electricity bill", "personal", "high"],
    ["Walk 8k steps", "fitness", "low"],
    ["Review PRs", "work", "medium"],
    ["Journal", "personal", "low"],
    ["Call mom", "personal", "medium"],
  ];
  let pi = 0;
  for (let day = 1; day <= 6; day++) {
    const ds = sd(-day);
    const count = [3, 2, 3, 2, 3, 1][day - 1] || 2;
    for (let k = 0; k < count; k++) {
      const p = past[pi % past.length];
      pi++;
      tasks.push(
        mk({
          title: p[0],
          category: p[1],
          priority: p[2],
          scheduledDate: ds,
          completed: true,
          completedAt: ds,
        })
      );
    }
  }

  const water: Record<string, number> = {};
  water[today] = 1250;
  water[sd(-1)] = 3000;
  water[sd(-2)] = 2500;
  water[sd(-3)] = 3250;
  water[sd(-4)] = 2000;
  water[sd(-5)] = 2750;
  water[sd(-6)] = 1500;

  const habits: Habit[] = [
    { id: uid(), name: "Drink water", icon: "droplet", color: "#0ea5e9", soft: "#e9f6ff", done: { [sd(-1)]: 1, [sd(-2)]: 1, [sd(-3)]: 1, [today]: 1 } },
    { id: uid(), name: "Read 20 minutes", icon: "book", color: "#8b5cf6", soft: "#f3effe", done: { [sd(-1)]: 1, [sd(-2)]: 1 } },
    { id: uid(), name: "Workout", icon: "dumbbell", color: "#ef4444", soft: "#fdeeee", done: { [sd(-1)]: 1, [sd(-3)]: 1, [today]: 1 } },
    { id: uid(), name: "Meditate", icon: "leaf", color: "#22c55e", soft: "#ecfbf0", done: { [sd(-2)]: 1, [sd(-1)]: 1 } },
  ];

  const moods: Record<string, Mood> = {
    [sd(-1)]: "happy",
    [sd(-2)]: "neutral",
    [sd(-3)]: "happy",
  };
  const journal: Record<string, string> = {
    [sd(-1)]:
      "Solid day. Shipped the onboarding fix and finally got to the gym. Tomorrow: planning doc first thing, no distractions.",
  };
  const events = seedEvents(today, sd);

  return {
    simOffset: 0,
    tasks,
    water,
    waterGoal: 3000,
    habits,
    moods,
    journal,
    pomoCycles: {},
    events,
    settings: {
      theme: "light",
      muted: false,
      notif: { morning: true, afternoon: false, evening: true },
    },
  };
}

export function migrate(d: DB): DB {
  // fill missing slices so old data upgrades cleanly
  const today = fmt(new Date());
  if (!d.events) {
    d.events = seedEvents(today, sdFrom);
  }
  if (typeof d.simOffset !== "number") d.simOffset = 0;
  if (!d.tasks) d.tasks = [];
  if (!d.water) d.water = {};
  if (typeof d.waterGoal !== "number") d.waterGoal = 3000;
  if (!d.habits) d.habits = [];
  if (!d.moods) d.moods = {};
  if (!d.journal) d.journal = {};
  if (!d.pomoCycles) d.pomoCycles = {};
  if (!d.settings) {
    d.settings = {
      theme: "light",
      muted: false,
      notif: { morning: true, afternoon: false, evening: true },
    };
  }
  if (!d.settings.notif) {
    d.settings.notif = { morning: true, afternoon: false, evening: true };
  }
  return d;
}
