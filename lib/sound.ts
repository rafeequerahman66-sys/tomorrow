/**
 * WebAudio sound engine — no audio files. Lazily creates a single
 * AudioContext (resumed on first gesture). All sounds gated by `muted`.
 */

let ac: AudioContext | null = null;

function ctx(muted: boolean): AudioContext | null {
  if (muted) return null;
  try {
    if (!ac) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      ac = new AC();
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  } catch {
    return null;
  }
}

function note(
  c: AudioContext,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "square",
  vol = 0.12
) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(c.destination);
  o.start(start);
  o.stop(start + dur + 0.02);
}

/** rising 3-note chirp for task / habit / event create */
export function boop(muted: boolean) {
  const c = ctx(muted);
  if (!c) return;
  const t = c.currentTime;
  note(c, 523, t, 0.1, "square", 0.1);
  note(c, 784, t + 0.07, 0.14, "square", 0.11);
  note(c, 1046, t + 0.15, 0.16, "triangle", 0.08);
}

/** 5-note rising arpeggio for goal reached / pomodoro end */
export function fanfare(muted: boolean) {
  const c = ctx(muted);
  if (!c) return;
  const t = c.currentTime;
  [523, 659, 784, 1046, 1318].forEach((f, i) =>
    note(c, f, t + i * 0.09, 0.22, "triangle", 0.1)
  );
}

/** single soft sine for water add */
export function tick(muted: boolean) {
  const c = ctx(muted);
  if (!c) return;
  const t = c.currentTime;
  note(c, 660, t, 0.12, "sine", 0.09);
}

/** prime the audio context on a user gesture (so timers can play later) */
export function primeAudio(muted: boolean) {
  ctx(muted);
}
