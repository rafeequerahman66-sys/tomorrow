# Tomorrow

**plan it. forget it not.** — a calm, local-first personal productivity web app.

Everything lives in your browser via `localStorage`; there is no backend, no auth, and no database. Open it, and it just works.

## Features

- **Today** — greeting, daily-rotating quote, stat cards (planned, done, streak, completion), water mini-ring, mood picker, and calendar widgets.
- **Tasks** — Today/Tomorrow split, quick-add + full editor, drag-to-reorder, category & priority filters, inline expandable notes, animated completion (sound + confetti), and automatic carry-forward of unfinished tasks.
- **Calendar** — Month / Week / Day views, drag-to-move events, recurrence (daily/weekly/monthly), reminders, and a color-coded event editor.
- **Water** — daily goal, quick-add buttons, circular progress ring, and a 7-day history chart.
- **Stats** — completion rates, streaks, a 7-day bar chart, and per-category breakdown.
- **History** — every completed task, searchable, with restore / delete.
- **Habits** — streaks and a 7-day toggle grid.
- **Journal** — per-day entry with mood and word count.
- **Focus** — a Pomodoro timer (25 / 5) with session counting.
- **Settings** — light/dark theme, sound toggle, reminders, export/import JSON, "simulate next day", and reset.

Keyboard shortcuts: `N` new task · `/` jump to Tasks · `D` toggle theme · `M` toggle mute · `Esc` close modal.

## Stack

- [Next.js 15](https://nextjs.org/) (App Router) + React 19 + TypeScript
- Tailwind CSS + shadcn-style UI primitives (Radix)
- Framer Motion (animations) + lucide-react (icons)
- WebAudio for sounds, DOM confetti — no media files
- `localStorage` for all persistence

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
```

## Project structure

```
app/            App Router entry + global styles
components/     AppShell, views/, modals, shared UI
contexts/       StoreProvider (the app store) + ThemeProvider
hooks/          useLocalStorage, useToday
lib/            types, dates, seed, sound, confetti, constants
```

All app state is held in a single store (`contexts/StoreProvider.tsx`) and persisted under the key `tomorrow.app.v1`, with a `migrate()` step so older saved data upgrades cleanly.
