/**
 * Date helpers. The "now"-relative ones take a `simOffset` (days) so the
 * "Simulate next day" feature can shift the app's notion of "today".
 */

export function fmt(d: Date): string {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function nowWithOffset(simOffset = 0): Date {
  return new Date(Date.now() + simOffset * 86400000);
}

export function todayStr(simOffset = 0): string {
  return fmt(nowWithOffset(simOffset));
}

export function tomorrowStr(simOffset = 0): string {
  const d = nowWithOffset(simOffset);
  d.setDate(d.getDate() + 1);
  return fmt(d);
}

export function shiftStr(base: string, n: number): string {
  const d = new Date(base + "T00:00:00");
  d.setDate(d.getDate() + n);
  return fmt(d);
}

export function parse(s: string): Date {
  return new Date(s + "T00:00:00");
}

export function dueLabel(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h < 12 ? "AM" : "PM";
  const hh = ((h + 11) % 12) + 1;
  return hh + ":" + String(m).padStart(2, "0") + " " + ap;
}

export function compactTime(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h < 12 ? "a" : "p";
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return hh + (m ? ":" + String(m).padStart(2, "0") : "") + ap;
}

export function minutes(t: string): number {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function relDate(s: string, simOffset = 0): string {
  const t = todayStr(simOffset);
  if (s === t) return "Today";
  if (s === tomorrowStr(simOffset)) return "Tomorrow";
  if (s === shiftStr(t, -1)) return "Yesterday";
  const d = parse(s);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}
