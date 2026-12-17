# Driver Log: guide for Claude Code

Driver Log is a mobile-first, installable PWA that helps a rideshare driver see what driving really pays: net profit, net per hour, cost per km, and fuel economy. It is a personal tool and a portfolio project, so code quality, documentation and accessibility matter.

- Owner: Alexandre Aimbiré, senior frontend developer based in São Paulo.
- Live: https://driver-log-beta.vercel.app/
- Repo: https://github.com/alexvickers/driver-log
- License: MIT. Keep it that way in READMEs and package.json.
- The app was built in collaboration with Claude. Keep that credit in the README ("How it was built") and on the portfolio card.

## Stack

- Next.js (App Router) + TypeScript, exported as a static site (`output: "export"`). No server code, no API routes.
- Plain CSS in `app/globals.css` with design tokens (`--bg`, `--card`, `--ink`, `--mut`, `--line`, `--acc`, `--pos`, `--neg`) and automatic dark mode. No Tailwind in this app.
- Dexie (IndexedDB) is the primary data store on the device.
- Supabase (Postgres, auth, row-level security) is the optional cloud copy. Email and password login, no sign-up screen (sign-ups are disabled in the dashboard).
- Recharts for charts.
- PWA: `public/manifest.webmanifest`, `public/sw.js` (network first, registered in production only).
- Hosted on Vercel. Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (set in `.env.local` and in Vercel). The anon key is public by design. Never use or commit a service_role/secret key.

## Commands

```
npm run dev      # local dev; the service worker does not register here
npm run build    # static export to out/; run this before every push
```

There are no tests yet. Adding them is on the roadmap (Vitest on `lib/stats.ts`).

## Architecture

```
app/            Routes: / (dashboard), /shifts, /expenses, /settings (/backup redirects there); layout.tsx
components/     Views and shared UI (Dashboard, ShiftsView, ExpensesView, BackupView,
                CloudSync, SyncManager, ActiveBanner, BackupReminder, ProfitChart, Nav,
                NoZoom, RegisterSW)
lib/db.ts       Dexie schema (versions 1 to 3)
lib/types.ts    Shift, Expense, Category/CATEGORIES, ActiveShift, Meta
lib/data.ts     ALL writes go through here (add, soft delete, replaceAllData)
lib/useData.ts  Hook that loads non-deleted rows; reloads on DATA_EVENT and SYNC_EVENT
lib/sync.ts     Cloud sync (push, pull, status store)
lib/events.ts   DATA_EVENT (local change), SYNC_EVENT (remote changes applied)
lib/stats.ts    Calculations: hours, summarize, series (chart), fuel intervals
lib/active.ts   Open-shift state and live timer
lib/backup.ts   Backup file creation, share sheet, backup info
lib/format.ts   BRL currency, locale-aware numbers, dates, parsing
lib/i18n/       en.ts (source strings, typed) and pt.ts; LanguageProvider + useI18n()
supabase/schema.sql   Cloud schema (tables, trigger, RLS) plus grants
```

## Data model and sync rules (important)

- Shifts: date, start, end (HH:MM), odoStart, odoEnd, gross, tips. Hours handle shifts that cross midnight. Gross for a period includes tips.
- Expenses: date, cat, amount, liters, odometer, fullTank. Categories: fuel, food (shown as "Meals"), caffeine ("Coffee & energy drinks"), maintenance, wash, tolls, other. Add new ones in `CATEGORIES`, and also in the `check` constraint in `supabase/schema.sql`.
- Every row has sync fields: `uuid` (the cloud id), `dirty` (1 = not pushed yet), `deleted` (1 = soft-deleted), `updatedAt` (epoch ms). These are set in `lib/data.ts`.
- **Never write to `db.shifts` or `db.expenses` directly from UI code.** Use `lib/data.ts` so the sync fields are set and DATA_EVENT fires. Edits (not built yet) need an `updateShift`/`updateExpense` there that sets `dirty: 1` and `updatedAt`.
- **Deletes are soft** until pushed. Anything that reads rows must filter `!deleted` (`useData`, `lib/backup.ts` already do).
- Sync order: push dirty rows first, then pull rows with `updated_at` greater than the saved per-table cursor. Server trigger sets `updated_at`. A local dirty row wins over an incoming remote row. The cursor and the open shift live in the Dexie `meta` table.
- Sync runs on sign-in, after local changes (debounced), on `online`, and when the app becomes visible.
- Schema changes to Dexie: add a new `db.version(n)` with an `upgrade`, never edit an old version. Dexie cannot change a primary key.
- Backups (JSON) contain `shifts` and `expenses` without sync fields. Restoring replaces everything by soft-deleting current rows and adding new ones.
- Row-level security: each user reads and writes only their own rows. The authenticated role needs explicit `grant select, insert, update, delete` on both tables (new Supabase projects don't grant it automatically). Make sure `supabase/schema.sql` includes those grants.

## Fuel economy method

Full-tank method. Between two fuel entries marked "filled to full" that have an odometer reading, the liters added after the first one were burned over the distance between them (partial fills in between count toward the liters). Shift km inside that odometer range are work km, the rest is personal. The result is an average, which assumes similar consumption for work and personal driving. See `fuelStats` in `lib/stats.ts`.

## Conventions

- UI text is in English and Brazilian Portuguese. Never hardcode visible text: add it to `lib/i18n/en.ts` and `lib/i18n/pt.ts` and read it with `useI18n()`. The language comes from the device (any `pt` locale gets Portuguese, else English) unless overridden in Settings.
- Currency is always BRL; number and date formats follow the language (`pt-BR` or `en-GB`, see `lib/format.ts`). Decimal input accepts comma or dot.
- Mobile first. The main device is an iPhone. Test layout on iOS Safari: date and time inputs need explicit height and `minmax(0, 1fr)` grid columns. All inputs are 46px tall and 16px font (smaller triggers iOS zoom).
- Pinch zoom is disabled on purpose (viewport settings, `touch-action`, and `NoZoom` for iOS). An accessibility pass is planned to compensate (see roadmap), so don't claim WCAG compliance until it is done and tested.
- Charts and colors must work in light and dark mode through the CSS tokens.
- Versioning: semantic versioning, staying at 0.x until finished. Every change gets an entry in `CHANGELOG.md` (Keep a Changelog format) under `[Unreleased]`, and releases are git tags (`v0.x.y`) plus the `version` in `package.json`. The native app, when it happens, is a separate project.
- Don't delete the home screen icon on a phone to "refresh" the app. On iOS that erases the local data (it is recoverable only if the cloud sync is current). After a deploy, close and reopen the app.

## Roadmap, in order

Next:
1. Weekly net-profit target (v0.6.0): target stored in `meta` (and ideally synced), progress bar on the dashboard for the current Monday to Sunday week, with net so far, amount left, days left and amount per remaining day. Uses the same net figure as the rest of the dashboard. Include it in backups.
2. Editing existing shifts and expenses (reuse the forms; update through `lib/data.ts`).
3. Maintenance reminders based on odometer readings.
4. Unit tests for `lib/stats.ts` (full-tank intervals, midnight shifts, partial fills), plus CI on GitHub.

Backlog:
- Accessibility pass toward WCAG 2.2 AA: in-app text size setting (needs `px` to `rem` for input heights and padding), optional pinch-zoom toggle, larger touch targets (the Delete buttons), a table alternative for the chart, contrast and reduced-motion checks, VoiceOver testing.
- Dashboard: cumulative net line with the weekly target on it; net per hour by weekday; net per hour per shift.
- Backup reminder banner can be simplified now that cloud sync exists.
- Update README screenshots and the portfolio card when features change.

Future (separate project): native app (React Native or similar) with GPS trip tracking, because a web app cannot track location reliably in the background.

## Known caveats

- The sync code and some later features were written without compiling or running them. If something misbehaves, check `lib/sync.ts` first (typing of the Dexie tables is deliberately loose through the `SyncTable` interface).
- `README.md` still needs: "no account, no backend" wording replaced by the local-first plus optional Supabase description, the Supabase line in the tech stack, and the roadmap synced with this file.
- `supabase/schema.sql` in the repo should include the two `grant` lines for the `authenticated` role.
