# Changelog

All notable changes to Driver Log are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Versions below 1.0.0 may include changes that affect how existing data is stored.

## [Unreleased]

### Changed

- Tips are no longer part of the shift forms. When there is one, add it to the saved shift with "Add tip" in the shift history, where it can also be corrected or removed. Tips already saved are kept and still count toward earnings.
- Tolls no longer count as an expense, because Uber reimburses them. They're gone from the category list, and tolls logged earlier no longer reduce net profit, net per hour or the chart, or add to expenses and cost per km. Those entries stay in the history, marked "reimbursed, not counted", and older backups that contain tolls still restore.

### Added

- A little something hidden on the Shifts page.

### Fixed

- The hidden something not responding to taps on iPhone.

## [0.6.0] - 2026-12-17

### Added

- Brazilian Portuguese version of the whole app. It's picked automatically from the phone's language: Portuguese if the phone is set to Portuguese, English for everything else.
- Language setting (Automatic, English, Português) in Settings. The choice is saved on the device.

### Changed

- The Backup tab is now Settings ("Ajustes" in Portuguese). Backup and cloud sync are one section inside it, next to Language. The old `/backup` address redirects to `/settings`.
- Numbers, amounts and dates follow the app's language: R$ 1.234,56 in Portuguese, R$1,234.56 in English. Amounts are still in reais in both.
- Chart weekday and month names, expense categories and confirmation prompts are translated too.
- Icons across the app with [lucide-react](https://lucide.dev): the bottom navigation, every dashboard stat card, section headings, buttons, banners, and the shift and expense history (each expense shows its category icon). Only the icons used are bundled, adding about 20 KB (uncompressed) to the app's JavaScript.
- README and CLAUDE.md updated for the current app: local-first storage with optional Supabase sync (no longer listed as a future plan), English and Brazilian Portuguese, icons, the Settings tab, cloud sync setup, and the new roadmap (weekly target, editing, maintenance reminders, then tests and CI).

### Fixed

- "End shift" and "Save shift" (manual entry) doing nothing on iPhone. Saving no longer depends on `crypto.randomUUID`, which older iOS Safari versions don't have, so the save no longer fails silently there.
- Shift forms now check the fields themselves and show a message ("Enter the current odometer reading.", etc.) instead of relying on the browser's required-field check, which iOS Safari can block without any visible feedback.
- If saving a shift fails for any other reason, the error is shown under the form. The buttons are disabled while saving, so repeated taps can't create duplicates.
- The manual entry form shows its messages right under its own button.

## [0.5.0] - 2026-12-09

### Added

- Optional cloud sync with Supabase: sign in on the Backup tab and every change is saved locally first, then uploaded. The app still works offline and without an account.
- Row-level security, so each user can only read and write their own rows.
- Backup reminder banner when data isn't backed up, and a "Save backup" button that opens the iPhone share sheet (iCloud Drive, Files, AirDrop).
- Request for persistent browser storage.
- Dashboard chart showing every day of the period, with gross above the line, expenses below it, and net as a marker.
- Pinch-to-zoom and double-tap zoom are disabled.

### Changed

- Database schema v3: every entry has a cloud id and sync flags. Existing entries are uploaded on the first sync.
- Deleting an entry is now a soft delete until the deletion has synced.
- The Backup tab now explains what erases local data.

### Fixed

- Missing padding on the fuel economy placeholder card.
- Date and time inputs overflowing their columns and being taller than other fields on iOS Safari.

## [0.4.0] - 2026-12-01

### Added

- Start and end shift flow: start and end times come from the device clock, with a live timer while a shift is open.
- "Shift in progress" banner on every tab while a shift is open, linking back to the shift screen.
- The open shift is saved on the device, so closing the app or locking the phone doesn't lose it.
- Database schema v2 with a `meta` table for app state. Existing shifts and expenses are untouched.

### Changed

- Shifts are now started with the current odometer and ended with the final odometer, earnings, and tips.
- The manual shift form moved under "Add a past shift manually", for shifts that weren't logged live.

## [0.3.0] - 2026-11-28

### Added

- Expense categories for meals and for coffee and energy drinks.
- Dashboard cards for coffee and meals spending, as a total and per shift.

### Changed

- README rewritten: current features, how fuel economy works, an updated roadmap, and a note on how the app was built.

## [0.2.0] - 2026-11-27

### Added

- Fuel expenses now record liters, the odometer reading, and whether the tank was filled to full.
- Fuel economy (km per liter) on the dashboard, calculated between full-tank fill-ups.
- Work versus personal kilometers, and the estimated fuel cost of work driving.
- Backup and CSV export include the new fuel fields. Backups made before this version still restore.

## [0.1.0] - 2026-11-25

### Added

- Shift log with odometer readings, earnings, and tips, including shifts that cross midnight.
- Expense log with categories.
- Dashboard with weekly, monthly, and all-time views, net profit, per-km and per-hour figures, and a net-profit chart.
- Backup and restore as JSON, and CSV export.
- Installable, offline-capable PWA with all data stored locally in the browser.

[Unreleased]: https://github.com/alexvickers/driver-log/compare/v0.6.0...HEAD
[0.6.0]: https://github.com/alexvickers/driver-log/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/alexvickers/driver-log/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/alexvickers/driver-log/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/alexvickers/driver-log/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/alexvickers/driver-log/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/alexvickers/driver-log/releases/tag/v0.1.0
