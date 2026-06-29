"use client";

import * as React from "react";
import type {
  CalEvent,
  DB,
  EventDraft,
  Habit,
  Mood,
  PomoState,
  Task,
  TaskDraft,
  View,
  CategoryKey,
  Priority,
} from "@/lib/types";
import { seed, migrate } from "@/lib/seed";
import { HABIT_PALETTE, STORAGE_KEY } from "@/lib/constants";
import {
  fmt,
  minutes,
  parse,
  shiftStr,
  uid,
} from "@/lib/dates";
import { boop, fanfare, tick, primeAudio } from "@/lib/sound";
import { confetti } from "@/lib/confetti";
import { EVENT_CATS } from "@/lib/constants";

type UIState = {
  view: View;
  dayTab: "today" | "tomorrow";
  quickText: string;
  search: string;
  filterCat: "all" | CategoryKey;
  filterPri: "all" | Priority;
  expanded: Record<string, boolean>;
  editorOpen: boolean;
  draft: TaskDraft | null;
  histSearch: string;
  habitDraft: string;
  journalOffset: number;
  pomo: PomoState;
  calView: "month" | "week" | "day";
  calCursor: string;
  evEditorOpen: boolean;
  evDraft: EventDraft | null;
  goalInput: string | undefined;
};

export type Store = {
  db: DB;
  ui: UIState;
  // date helpers bound to simOffset
  todayStr: () => string;
  tomorrowStr: () => string;
  now: () => Date;
  // ui setters
  setView: (v: View) => void;
  setUI: (patch: Partial<UIState>) => void;
  // selectors
  occursOn: (e: CalEvent, ds: string) => boolean;
  eventsOn: (ds: string) => CalEvent[];
  upcomingEvents: (
    days: number,
    pred: (e: CalEvent) => boolean,
    limit: number
  ) => { e: CalEvent; ds: string }[];
  eventColor: (e: CalEvent) => string;
  dayDone: (ds: string) => number;
  currentStreak: () => number;
  longestStreak: () => number;
  habitStreak: (h: Habit) => number;
  // task actions
  toggleTask: (id: string, center?: { x: number; y: number }) => void;
  deleteTask: (id: string) => void;
  restoreTask: (id: string) => void;
  setNotes: (id: string, v: string) => void;
  toggleNotes: (id: string) => void;
  reorder: (dragId: string, overId: string) => void;
  quickAdd: () => void;
  // editor
  openNewEditor: () => void;
  openEdit: (id: string) => void;
  closeEditor: () => void;
  patchDraft: (p: Partial<TaskDraft>) => void;
  saveDraft: () => void;
  deleteFromEditor: () => void;
  // water
  addWater: (ml: number) => void;
  setGoal: (v: string) => void;
  // habits
  addHabit: () => void;
  toggleHabit: (id: string, ds: string) => void;
  deleteHabit: (id: string) => void;
  // mood / journal
  setMood: (ds: string, m: Mood) => void;
  journalDateStr: () => string;
  setJournal: (v: string) => void;
  // pomodoro
  pomoToggle: () => void;
  pomoReset: () => void;
  pomoSet: (mode: "focus" | "break") => void;
  // settings
  onToggleTheme: () => void;
  setTheme: (t: "light" | "dark") => void;
  onToggleMute: () => void;
  toggleNotif: (k: "morning" | "afternoon" | "evening") => void;
  testNotif: () => void;
  advanceDay: () => void;
  exportData: () => void;
  importData: () => void;
  resetData: () => void;
  // calendar / events
  calNav: (dir: number) => void;
  openNewEvent: (ds?: string) => void;
  openEditEvent: (id: string) => void;
  closeEvEditor: () => void;
  patchEv: (p: Partial<EventDraft>) => void;
  saveEvent: () => void;
  deleteEvent: () => void;
  moveEvent: (id: string, ds: string) => void;
  // drag refs
  dragRef: React.MutableRefObject<string | null>;
  evDragRef: React.MutableRefObject<string | null>;
};

const StoreContext = React.createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

function loadDB(): DB {
  try {
    const r = localStorage.getItem(STORAGE_KEY);
    if (r) return migrate(JSON.parse(r));
  } catch {
    /* ignore */
  }
  const d = seed();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
  return d;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = React.useState<DB>(() => seed());
  const [ui, setUi] = React.useState<UIState>({
    view: "dashboard",
    dayTab: "tomorrow",
    quickText: "",
    search: "",
    filterCat: "all",
    filterPri: "all",
    expanded: {},
    editorOpen: false,
    draft: null,
    histSearch: "",
    habitDraft: "",
    journalOffset: 0,
    pomo: { mode: "focus", remaining: 1500, running: false },
    calView: "month",
    calCursor: fmt(new Date()),
    evEditorOpen: false,
    evDraft: null,
    goalInput: undefined,
  });

  const dragRef = React.useRef<string | null>(null);
  const evDragRef = React.useRef<string | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  // keep a live ref to db for the pomodoro interval closure
  const dbRef = React.useRef(db);
  dbRef.current = db;

  // ---------- persistence ----------
  const persist = React.useCallback((d: DB) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch {
      /* ignore */
    }
  }, []);

  // commit a db update: produce new object, persist, set state
  const commit = React.useCallback(
    (updater: (d: DB) => void) => {
      setDb((prev) => {
        const next: DB = structuredCloneSafe(prev);
        updater(next);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const setUI = React.useCallback((patch: Partial<UIState>) => {
    setUi((prev) => ({ ...prev, ...patch }));
  }, []);
  const setView = React.useCallback((v: View) => setUI({ view: v }), [setUI]);

  // ---------- date helpers ----------
  const now = React.useCallback(
    () => new Date(Date.now() + (db.simOffset || 0) * 86400000),
    [db.simOffset]
  );
  const todayStr = React.useCallback(() => fmt(now()), [now]);
  const tomorrowStr = React.useCallback(() => {
    const d = now();
    d.setDate(d.getDate() + 1);
    return fmt(d);
  }, [now]);

  // ---------- load from localStorage on mount + carry-forward ----------
  React.useEffect(() => {
    const loaded = loadDB();
    // carry forward unfinished tasks scheduled before "today"
    const t = fmt(new Date(Date.now() + (loaded.simOffset || 0) * 86400000));
    loaded.tasks.forEach((tk) => {
      if (!tk.completed && tk.scheduledDate < t) {
        tk.scheduledDate = t;
        tk.carried = (tk.carried || 0) + 1;
      }
    });
    persist(loaded);
    setDb(loaded);
    setUi((p) => ({ ...p, calCursor: t }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- keyboard shortcuts ----------
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (
        (e.target as HTMLElement)?.tagName || ""
      ).toLowerCase();
      if (tag === "input" || tag === "textarea") {
        if (e.key === "Escape") (e.target as HTMLElement).blur();
        return;
      }
      if (uiRef.current.editorOpen || uiRef.current.evEditorOpen) {
        if (e.key === "Escape") {
          setUI({ editorOpen: false, draft: null, evEditorOpen: false, evDraft: null });
        }
        return;
      }
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        openNewEditor();
      } else if (e.key === "/") {
        e.preventDefault();
        setUI({ view: "tasks" });
      } else if (e.key === "d" || e.key === "D") {
        onToggleTheme();
      } else if (e.key === "m" || e.key === "M") {
        onToggleMute();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep a ref to ui so the keydown closure sees latest
  const uiRef = React.useRef(ui);
  uiRef.current = ui;

  // ---------- selectors ----------
  const eventColor = React.useCallback(
    (e: CalEvent) =>
      e.color || EVENT_CATS[e.category]?.color || "#f97316",
    []
  );
  const occursOn = React.useCallback((e: CalEvent, ds: string) => {
    if (!e.date || ds < e.date) return false;
    const r = e.recurring || "none";
    if (r === "none") return e.date === ds;
    const a = parse(e.date),
      b = parse(ds);
    if (r === "daily") return true;
    if (r === "weekly") return a.getDay() === b.getDay();
    if (r === "monthly") return a.getDate() === b.getDate();
    return e.date === ds;
  }, []);
  const eventsOn = React.useCallback(
    (ds: string) =>
      (db.events || [])
        .filter((e) => occursOn(e, ds))
        .sort((x, y) => minutes(x.start) - minutes(y.start)),
    [db.events, occursOn]
  );
  const upcomingEvents = React.useCallback(
    (days: number, pred: (e: CalEvent) => boolean, limit: number) => {
      const res: { e: CalEvent; ds: string }[] = [];
      const t = todayStr();
      for (let i = 0; i < days; i++) {
        const ds = shiftStr(t, i);
        eventsOn(ds).forEach((e) => {
          if (pred(e)) res.push({ e, ds });
        });
      }
      return res.slice(0, limit);
    },
    [eventsOn, todayStr]
  );
  const dayDone = React.useCallback(
    (ds: string) =>
      db.tasks.filter((t) => t.completed && t.completedAt === ds).length,
    [db.tasks]
  );
  const currentStreak = React.useCallback(() => {
    let s = 0;
    let c = todayStr();
    if (dayDone(c) === 0) c = shiftStr(c, -1);
    while (dayDone(c) > 0) {
      s++;
      c = shiftStr(c, -1);
    }
    return s;
  }, [dayDone, todayStr]);
  const longestStreak = React.useCallback(() => {
    const days = [
      ...new Set(
        db.tasks
          .filter((t) => t.completed && t.completedAt)
          .map((t) => t.completedAt as string)
      ),
    ].sort();
    let best = 0,
      run = 0,
      prev: string | null = null;
    days.forEach((d) => {
      if (prev && shiftStr(prev, 1) === d) run++;
      else run = 1;
      prev = d;
      if (run > best) best = run;
    });
    return best;
  }, [db.tasks]);
  const habitStreak = React.useCallback(
    (h: Habit) => {
      let s = 0;
      let c = todayStr();
      if (!h.done[c]) c = shiftStr(c, -1);
      while (h.done[c]) {
        s++;
        c = shiftStr(c, -1);
      }
      return s;
    },
    [todayStr]
  );

  // ---------- task actions ----------
  const toggleTask = React.useCallback(
    (id: string, center?: { x: number; y: number }) => {
      let didComplete = false;
      commit((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (!t) return;
        const completing = !t.completed;
        t.completed = completing;
        t.completedAt = completing ? fmt(new Date(Date.now() + (d.simOffset || 0) * 86400000)) : null;
        didComplete = completing;
      });
      if (didComplete) {
        boop(dbRef.current.settings.muted);
        if (center) confetti(center.x, center.y, false);
      }
    },
    [commit]
  );
  const deleteTask = React.useCallback(
    (id: string) => commit((d) => { d.tasks = d.tasks.filter((t) => t.id !== id); }),
    [commit]
  );
  const restoreTask = React.useCallback(
    (id: string) =>
      commit((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (t) {
          t.completed = false;
          t.completedAt = null;
          t.scheduledDate = fmt(new Date(Date.now() + (d.simOffset || 0) * 86400000));
        }
      }),
    [commit]
  );
  const setNotes = React.useCallback(
    (id: string, v: string) =>
      commit((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (t) t.notes = v;
      }),
    [commit]
  );
  const toggleNotes = React.useCallback(
    (id: string) =>
      setUi((p) => ({ ...p, expanded: { ...p.expanded, [id]: !p.expanded[id] } })),
    []
  );
  const reorder = React.useCallback(
    (dragId: string, overId: string) => {
      if (dragId === overId) return;
      commit((d) => {
        const from = d.tasks.findIndex((t) => t.id === dragId);
        const to = d.tasks.findIndex((t) => t.id === overId);
        if (from < 0 || to < 0) return;
        const [m] = d.tasks.splice(from, 1);
        d.tasks.splice(to, 0, m);
      });
    },
    [commit]
  );
  const quickAdd = React.useCallback(() => {
    const txt = (uiRef.current.quickText || "").trim();
    if (!txt) return;
    commit((d) => {
      const date =
        uiRef.current.dayTab === "today" ? todayStr() : tomorrowStr();
      d.tasks.push({
        id: uid(),
        title: txt,
        desc: "",
        notes: "",
        priority: "medium",
        category: "other",
        dueTime: "",
        completed: false,
        createdAt: Date.now(),
        completedAt: null,
        carried: 0,
        scheduledDate: date,
      });
    });
    setUI({ quickText: "" });
  }, [commit, setUI, todayStr, tomorrowStr]);

  // ---------- editor ----------
  const openNewEditor = React.useCallback(() => {
    setUi((p) => ({
      ...p,
      editorOpen: true,
      draft: {
        id: null,
        title: p.quickText || "",
        desc: "",
        notes: "",
        priority: "medium",
        category: "work",
        dueTime: "",
        day: p.dayTab,
      },
    }));
  }, []);
  const openEdit = React.useCallback(
    (id: string) => {
      const t = db.tasks.find((x) => x.id === id);
      if (!t) return;
      const day = t.scheduledDate === todayStr() ? "today" : t.scheduledDate === tomorrowStr() ? "tomorrow" : "today";
      setUI({
        editorOpen: true,
        draft: {
          id: t.id,
          title: t.title,
          desc: t.desc,
          notes: t.notes,
          priority: t.priority,
          category: t.category,
          dueTime: t.dueTime,
          day,
        },
      });
    },
    [db.tasks, setUI, todayStr, tomorrowStr]
  );
  const closeEditor = React.useCallback(
    () => setUI({ editorOpen: false, draft: null }),
    [setUI]
  );
  const patchDraft = React.useCallback(
    (p: Partial<TaskDraft>) =>
      setUi((s) => (s.draft ? { ...s, draft: { ...s.draft, ...p } } : s)),
    []
  );
  const saveDraft = React.useCallback(() => {
    const d = uiRef.current.draft;
    if (!d || !d.title.trim()) {
      closeEditor();
      return;
    }
    commit((db2) => {
      const date = d.day === "today" ? todayStr() : tomorrowStr();
      if (d.id) {
        const t = db2.tasks.find((x) => x.id === d.id);
        if (t)
          Object.assign(t, {
            title: d.title.trim(),
            desc: d.desc,
            notes: d.notes,
            priority: d.priority,
            category: d.category,
            dueTime: d.dueTime,
            scheduledDate: date,
          });
      } else {
        db2.tasks.push({
          id: uid(),
          title: d.title.trim(),
          desc: d.desc,
          notes: d.notes,
          priority: d.priority,
          category: d.category,
          dueTime: d.dueTime,
          completed: false,
          createdAt: Date.now(),
          completedAt: null,
          carried: 0,
          scheduledDate: date,
        });
      }
    });
    setUI({ editorOpen: false, draft: null, quickText: "" });
  }, [closeEditor, commit, setUI, todayStr, tomorrowStr]);
  const deleteFromEditor = React.useCallback(() => {
    const d = uiRef.current.draft;
    if (d && d.id) deleteTask(d.id);
    closeEditor();
  }, [closeEditor, deleteTask]);

  // ---------- water ----------
  const addWater = React.useCallback(
    (ml: number) => {
      const muted = dbRef.current.settings.muted;
      const t = todayStr();
      const before = dbRef.current.water[t] || 0;
      const goal = dbRef.current.waterGoal;
      const after = Math.max(0, before + ml);
      commit((d) => {
        d.water[t] = after;
      });
      if (before < goal && after >= goal) {
        fanfare(muted);
        confetti(window.innerWidth / 2, window.innerHeight * 0.35, true);
      } else if (ml > 0) {
        tick(muted);
      }
    },
    [commit, todayStr]
  );
  const setGoal = React.useCallback(
    (v: string) => {
      const n = parseFloat(v);
      setUI({ goalInput: v });
      if (!isNaN(n) && n > 0)
        commit((d) => {
          d.waterGoal = Math.round(n * 1000);
        });
    },
    [commit, setUI]
  );

  // ---------- habits ----------
  const addHabit = React.useCallback(() => {
    const n = (uiRef.current.habitDraft || "").trim();
    if (!n) return;
    commit((d) => {
      const c = HABIT_PALETTE[d.habits.length % HABIT_PALETTE.length];
      d.habits.push({
        id: uid(),
        name: n,
        icon: "target",
        color: c[0],
        soft: c[1],
        done: {},
      });
    });
    setUI({ habitDraft: "" });
  }, [commit, setUI]);
  const toggleHabit = React.useCallback(
    (id: string, ds: string) => {
      let played = false;
      commit((d) => {
        const h = d.habits.find((x) => x.id === id);
        if (!h) return;
        if (h.done[ds]) delete h.done[ds];
        else {
          h.done[ds] = 1;
          played = true;
        }
      });
      if (played) boop(dbRef.current.settings.muted);
    },
    [commit]
  );
  const deleteHabit = React.useCallback(
    (id: string) => commit((d) => { d.habits = d.habits.filter((h) => h.id !== id); }),
    [commit]
  );

  // ---------- mood / journal ----------
  const setMood = React.useCallback(
    (ds: string, m: Mood) =>
      commit((d) => {
        if (d.moods[ds] === m) delete d.moods[ds];
        else d.moods[ds] = m;
      }),
    [commit]
  );
  const journalDateStr = React.useCallback(
    () => shiftStr(todayStr(), ui.journalOffset),
    [todayStr, ui.journalOffset]
  );
  const setJournal = React.useCallback(
    (v: string) => {
      const ds = shiftStr(todayStr(), uiRef.current.journalOffset);
      commit((d) => {
        d.journal[ds] = v;
      });
    },
    [commit, todayStr]
  );

  // ---------- pomodoro ----------
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };
  const pomoTick = React.useCallback(() => {
    setUi((p) => {
      const pomo = p.pomo;
      if (pomo.remaining <= 1) {
        stopTimer();
        fanfare(dbRef.current.settings.muted);
        if (pomo.mode === "focus") {
          const t = fmt(new Date(Date.now() + (dbRef.current.simOffset || 0) * 86400000));
          commit((d) => {
            d.pomoCycles[t] = (d.pomoCycles[t] || 0) + 1;
          });
          return { ...p, pomo: { mode: "break", remaining: 300, running: false } };
        }
        return { ...p, pomo: { mode: "focus", remaining: 1500, running: false } };
      }
      return { ...p, pomo: { ...pomo, remaining: pomo.remaining - 1 } };
    });
  }, [commit]);
  const pomoToggle = React.useCallback(() => {
    setUi((p) => {
      if (p.pomo.running) {
        stopTimer();
        return { ...p, pomo: { ...p.pomo, running: false } };
      }
      primeAudio(dbRef.current.settings.muted);
      stopTimer();
      timerRef.current = setInterval(() => pomoTick(), 1000);
      return { ...p, pomo: { ...p.pomo, running: true } };
    });
  }, [pomoTick]);
  const pomoReset = React.useCallback(() => {
    stopTimer();
    setUi((p) => ({
      ...p,
      pomo: { mode: p.pomo.mode, remaining: p.pomo.mode === "focus" ? 1500 : 300, running: false },
    }));
  }, []);
  const pomoSet = React.useCallback((mode: "focus" | "break") => {
    stopTimer();
    setUi((p) => ({
      ...p,
      pomo: { mode, remaining: mode === "focus" ? 1500 : 300, running: false },
    }));
  }, []);
  React.useEffect(() => () => stopTimer(), []);

  // ---------- settings ----------
  const onToggleTheme = React.useCallback(
    () =>
      commit((d) => {
        d.settings.theme = d.settings.theme === "dark" ? "light" : "dark";
      }),
    [commit]
  );
  const setTheme = React.useCallback(
    (t: "light" | "dark") => commit((d) => { d.settings.theme = t; }),
    [commit]
  );
  const onToggleMute = React.useCallback(
    () => commit((d) => { d.settings.muted = !d.settings.muted; }),
    [commit]
  );
  const toggleNotif = React.useCallback(
    (k: "morning" | "afternoon" | "evening") => {
      commit((d) => {
        d.settings.notif[k] = !d.settings.notif[k];
      });
      if (
        !dbRef.current.settings.notif[k] && // about to become true
        "Notification" in window &&
        Notification.permission === "default"
      ) {
        Notification.requestPermission();
      }
    },
    [commit]
  );
  const testNotif = React.useCallback(() => {
    if (!("Notification" in window)) {
      alert("Notifications are not supported in this browser.");
      return;
    }
    if (Notification.permission === "granted") {
      new Notification("Tomorrow", {
        body: "This is how your reminders will look. 🌟",
      });
    } else {
      Notification.requestPermission().then((p) => {
        if (p === "granted")
          new Notification("Tomorrow", { body: "Reminders are on! 🌟" });
      });
    }
  }, []);
  const advanceDay = React.useCallback(() => {
    commit((d) => {
      d.simOffset = (d.simOffset || 0) + 1;
      const t = fmt(new Date(Date.now() + d.simOffset * 86400000));
      d.tasks.forEach((tk) => {
        if (!tk.completed && tk.scheduledDate < t) {
          tk.scheduledDate = t;
          tk.carried = (tk.carried || 0) + 1;
        }
      });
    });
    const nt = fmt(new Date(Date.now() + ((dbRef.current.simOffset || 0) + 1) * 86400000));
    setUI({ view: "tasks", dayTab: "today", calCursor: nt });
  }, [commit, setUI]);
  const exportData = React.useCallback(() => {
    const blob = new Blob([JSON.stringify(dbRef.current, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tomorrow-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, []);
  const importData = React.useCallback(() => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "application/json";
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = migrate(JSON.parse(r.result as string));
          persist(d);
          setDb(d);
        } catch {
          alert("Could not read that file.");
        }
      };
      r.readAsText(f);
    };
    inp.click();
  }, [persist]);
  const resetData = React.useCallback(() => {
    if (confirm("Reset all data and start fresh?")) {
      const d = seed();
      persist(d);
      setDb(d);
    }
  }, [persist]);

  // ---------- calendar / events ----------
  const calNav = React.useCallback((dir: number) => {
    setUi((p) => {
      const v = p.calView;
      const d = parse(p.calCursor);
      if (v === "month") {
        const nd = new Date(d.getFullYear(), d.getMonth() + dir, Math.min(d.getDate(), 28));
        return { ...p, calCursor: fmt(nd) };
      } else if (v === "week") {
        return { ...p, calCursor: shiftStr(p.calCursor, 7 * dir) };
      }
      return { ...p, calCursor: shiftStr(p.calCursor, dir) };
    });
  }, []);
  const openNewEvent = React.useCallback(
    (ds?: string) =>
      setUI({
        evEditorOpen: true,
        evDraft: {
          id: null,
          title: "",
          desc: "",
          date: ds || todayStr(),
          start: "09:00",
          end: "10:00",
          category: "meeting",
          priority: "medium",
          color: "",
          notes: "",
          reminder: "10",
          recurring: "none",
        },
      }),
    [setUI, todayStr]
  );
  const openEditEvent = React.useCallback(
    (id: string) => {
      const e = (db.events || []).find((x) => x.id === id);
      if (!e) return;
      setUI({ evEditorOpen: true, evDraft: { ...e, color: e.color || "" } });
    },
    [db.events, setUI]
  );
  const closeEvEditor = React.useCallback(
    () => setUI({ evEditorOpen: false, evDraft: null }),
    [setUI]
  );
  const patchEv = React.useCallback(
    (p: Partial<EventDraft>) =>
      setUi((s) => (s.evDraft ? { ...s, evDraft: { ...s.evDraft, ...p } } : s)),
    []
  );
  const saveEvent = React.useCallback(() => {
    const d = uiRef.current.evDraft;
    if (!d || !d.title.trim()) {
      closeEvEditor();
      return;
    }
    let end = d.end;
    if (minutes(end) <= minutes(d.start)) {
      end =
        String(Math.min(23, Math.floor(minutes(d.start) / 60) + 1)).padStart(2, "0") +
        ":" +
        String(minutes(d.start) % 60).padStart(2, "0");
    }
    const isNew = !d.id;
    commit((db2) => {
      const obj: CalEvent = {
        id: d.id || uid(),
        title: d.title.trim(),
        desc: d.desc || "",
        date: d.date,
        start: d.start,
        end,
        category: d.category,
        priority: d.priority,
        color: d.color || "",
        notes: d.notes || "",
        reminder: d.reminder,
        recurring: d.recurring || "none",
      };
      if (d.id) {
        const i = db2.events.findIndex((x) => x.id === d.id);
        if (i >= 0) db2.events[i] = obj;
      } else {
        db2.events.push(obj);
      }
    });
    if (isNew) boop(dbRef.current.settings.muted);
    setUI({ evEditorOpen: false, evDraft: null });
  }, [closeEvEditor, commit, setUI]);
  const deleteEvent = React.useCallback(() => {
    const d = uiRef.current.evDraft;
    if (d && d.id)
      commit((db2) => {
        db2.events = db2.events.filter((x) => x.id !== d.id);
      });
    closeEvEditor();
  }, [closeEvEditor, commit]);
  const moveEvent = React.useCallback(
    (id: string, ds: string) =>
      commit((d) => {
        const e = (d.events || []).find((x) => x.id === id);
        if (e && e.date !== ds) e.date = ds;
      }),
    [commit]
  );

  const value: Store = {
    db,
    ui,
    todayStr,
    tomorrowStr,
    now,
    setView,
    setUI,
    occursOn,
    eventsOn,
    upcomingEvents,
    eventColor,
    dayDone,
    currentStreak,
    longestStreak,
    habitStreak,
    toggleTask,
    deleteTask,
    restoreTask,
    setNotes,
    toggleNotes,
    reorder,
    quickAdd,
    openNewEditor,
    openEdit,
    closeEditor,
    patchDraft,
    saveDraft,
    deleteFromEditor,
    addWater,
    setGoal,
    addHabit,
    toggleHabit,
    deleteHabit,
    setMood,
    journalDateStr,
    setJournal,
    pomoToggle,
    pomoReset,
    pomoSet,
    onToggleTheme,
    setTheme,
    onToggleMute,
    toggleNotif,
    testNotif,
    advanceDay,
    exportData,
    importData,
    resetData,
    calNav,
    openNewEvent,
    openEditEvent,
    closeEvEditor,
    patchEv,
    saveEvent,
    deleteEvent,
    moveEvent,
    dragRef,
    evDragRef,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// structuredClone is available in modern runtimes; fall back to JSON for safety
function structuredCloneSafe<T>(obj: T): T {
  if (typeof structuredClone === "function") return structuredClone(obj);
  return JSON.parse(JSON.stringify(obj));
}
