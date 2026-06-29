/**
 * DOM confetti — spawns absolutely-positioned colored squares/circles at
 * (x, y), animates them outward + down with rotation + fade, then removes.
 */

const COLORS = [
  "#f97316",
  "#fb923c",
  "#fbbf24",
  "#34d399",
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
];

export function confetti(x: number, y: number, big = false) {
  if (typeof document === "undefined") return;
  const n = big ? 60 : 26;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    const sz = big ? 7 + Math.random() * 7 : 6 + Math.random() * 5;
    const ang = Math.random() * Math.PI * 2;
    const dist = (big ? 120 : 70) + Math.random() * (big ? 160 : 90);
    el.style.cssText =
      "position:fixed;left:" +
      x +
      "px;top:" +
      y +
      "px;width:" +
      sz +
      "px;height:" +
      sz +
      "px;z-index:9999;pointer-events:none;border-radius:" +
      (Math.random() < 0.5 ? "50%" : "2px") +
      ";background:" +
      COLORS[i % COLORS.length] +
      ";";
    el.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    el.style.setProperty("--dy", Math.sin(ang) * dist + (big ? 80 : 60) + "px");
    el.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
    el.style.animation =
      "tmrw-confetti " +
      (0.8 + Math.random() * 0.6) +
      "s cubic-bezier(.2,.7,.3,1) forwards";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }
}
