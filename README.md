# Driver Log

A mobile-first, installable web app for rideshare drivers to track earnings, expenses, distance, and fuel economy, and see what they actually take home.

**Live demo:** [https://driver-log-beta.vercel.app/](https://driver-log-beta.vercel.app/)

## Why

Platform dashboards show gross earnings. They don't show what a shift really paid after fuel, coffee, and maintenance, or what each kilometer and each hour of driving is worth. Driver Log answers those questions with a few quick entries per shift.

## Features

- **Shift log:** start and end a shift with one tap, using the phone's clock. Enter the odometer when you start and end, plus earnings. Distance, hours, and earnings per km and per hour are calculated automatically. Past shifts can be added manually, and the occasional tip can be added to a shift afterwards.
- **Expense log:** fuel, meals, coffee and energy drinks, maintenance, car wash, and other. Tolls are left out because Uber reimburses them. Fuel entries also take liters, the odometer reading, and whether the tank was filled to full.
- **Dashboard:** weekly, monthly, and all-time views with net profit, gross, expenses, distance, time driving, gross per km, net per hour, cost per km, spending on coffee and meals (total and per shift), and a net-profit chart.
- **Fuel economy:** km per liter, the split between work and personal driving, and the estimated fuel cost of work driving (see below).
- **Local-first, with optional cloud sync:** everything is saved on the device first, so the app works offline and without an account. Signing in (email and password) syncs your data to the cloud through Supabase, so it survives a lost phone or cleared browser data.
- **Backup and export:** backup files (JSON, saved through the share sheet to iCloud Drive, Files or AirDrop), CSV export, and restore from a backup.
- **English and Brazilian Portuguese:** the language follows the phone's settings and can be changed in Settings. Numbers and dates follow the language; amounts are always in reais (BRL).
- **Installable PWA:** add it to a phone's home screen and use it like an app, with automatic dark mode.

## How fuel economy works

Driver Log uses the full-tank method. Between two fuel entries marked "filled to full" that have an odometer reading, every liter added after the first one was burned over the distance between them, including liters from partial fill-ups in between. Fuel economy is that distance divided by those liters.

That distance covers all driving, personal and work. Kilometers covered by logged shifts (matched by odometer range) count as work, and the rest counts as personal. This gives a work-versus-personal split and an estimate of the fuel cost of work driving, without having to refuel before and after every shift.

It is an average, so it assumes personal and work driving use fuel at a similar rate.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) with TypeScript, exported as a static site
- Plain CSS with design tokens and automatic dark mode
- [Dexie](https://dexie.org/) (IndexedDB) as the main data store on the device
- [Supabase](https://supabase.com/) (Postgres, auth and row-level security) for the optional cloud sync
- [Recharts](https://recharts.org/) for charts
- [Lucide](https://lucide.dev/) icons (`lucide-react`)
- English and Brazilian Portuguese translations with a small built-in dictionary, no i18n library
- Web app manifest and service worker for PWA support
- Deployed on [Vercel](https://vercel.com/)

## Getting started

```bash
git clone https://github.com/alexvickers/driver-log
cd driver-log
npm install
npm run dev
```

Open <http://localhost:3000>.

To create the static production build:

```bash
npm run build
```

The output is written to `out/` and can be served by any static host. The service worker only registers in production builds, so installing the app and testing offline use require the built version.

### Cloud sync (optional)

Without configuration the app runs local-only, and the cloud sync section in Settings says it is not configured. To enable sync, create a Supabase project and add its URL and anon key to `.env.local` (and to your host's environment variables):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

The anon key is public by design; row-level security keeps each user's rows private. Never put a `service_role` key in the app. The app expects `shifts` and `expenses` tables with row-level security limited to the owner, a trigger that sets `updated_at`, and `select, insert, update, delete` granted to the `authenticated` role. Sign-ups are disabled in the Supabase dashboard, so accounts are created there.

## Data and privacy

Data is stored in your browser's IndexedDB first, and that copy is tied to the exact domain it was saved on. Clearing site data, switching browsers, or moving the app to a different domain starts you with an empty local log.

If you sign in, every change is also uploaded to your own rows in Supabase and downloaded on your other devices. Each user can only read and write their own rows. Without signing in, nothing leaves the device; use backup files to keep a copy or move data between devices.

On iPhone, removing the app from the home screen also erases its local data. If cloud sync is current, signing in again restores it.

## Project structure

```
app/            Routes: dashboard, shifts, expenses, settings (/backup redirects there)
components/     Views, navigation, sync, banners, and the profit chart
lib/db.ts       Dexie database (local store)
lib/data.ts     All writes: add, soft delete, restore
lib/sync.ts     Cloud sync with Supabase (push, pull, status)
lib/stats.ts    Calculations: distance, hours, per-km and per-hour figures, fuel intervals
lib/types.ts    Shift and expense types, expense categories
lib/format.ts   Currency, number, and date helpers
lib/i18n/       English and Brazilian Portuguese strings
public/         Web app manifest, service worker, icons
```

## Roadmap

Next:

1. Weekly net-profit target, with a progress bar on the dashboard and the amount needed per remaining day
2. Editing existing shifts and expenses
3. Maintenance reminders based on odometer readings
4. Unit tests for the stats logic, and CI on GitHub

Backlog:

- Accessibility pass toward WCAG 2.2 AA: in-app text size setting, an optional pinch-zoom toggle, larger touch targets, a data-table alternative for the chart, contrast and reduced-motion checks, and screen reader testing
- Dashboard: cumulative net line with the weekly target drawn on it
- Dashboard: net per hour by weekday, averaged across all shifts
- Dashboard: net per hour for each shift

Future:

- A native app (React Native or similar) with GPS trip tracking. A web app can't track location reliably in the background, so this needs a proper native build.

## How it was built

Driver Log was planned and built in collaboration with [Claude](https://claude.ai), Anthropic's AI assistant, which helped with scoping, code, and documentation. I set the requirements, made the product decisions, tested the app, and deployed it.

## License

Released under the [MIT License](LICENSE).
