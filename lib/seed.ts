import type { DB } from "./types";

/**
 * The app's initial state is an empty store — no tasks, events, habits,
 * moods, journal entries, or water history. The app starts from zero and
 * fills up as you use it. ("Reset all data" in Settings returns here.)
 *
 * (A rich demo seed lived here previously; it's available in git history
 * if you ever want sample data back.)
 */
export function seed(): DB {
  return {
    simOffset: 0,
    tasks: [],
    water: {},
    waterGoal: 3000,
    habits: [],
    moods: {},
    journal: {},
    pomoCycles: {},
    events: [],
    settings: {
      theme: "light",
      muted: false,
      notif: { morning: true, afternoon: false, evening: true },
    },
  };
}

export function migrate(d: DB): DB {
  // Fill any missing slices so older saved data upgrades cleanly.
  if (typeof d.simOffset !== "number") d.simOffset = 0;
  if (!d.tasks) d.tasks = [];
  if (!d.water) d.water = {};
  if (typeof d.waterGoal !== "number") d.waterGoal = 3000;
  if (!d.habits) d.habits = [];
  if (!d.moods) d.moods = {};
  if (!d.journal) d.journal = {};
  if (!d.pomoCycles) d.pomoCycles = {};
  if (!d.events) d.events = [];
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
