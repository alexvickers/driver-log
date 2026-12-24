import { iso } from "./format";
import { isReimbursed, type Expense, type Shift } from "./types";

export type Period = "week" | "month" | "all";

export const km = (s: Shift) => Math.max(0, s.odoEnd - s.odoStart);

/** Hours between two HH:MM times; handles shifts that cross midnight. */
export function hours(start: string, end: string) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return ((eh * 60 + em - (sh * 60 + sm) + 1440) % 1440) / 60;
}

export function periodStart(p: Period) {
  if (p === "all") return "0000-00-00";
  const d = new Date();
  if (p === "month") d.setDate(1);
  else d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return iso(d);
}

export function summarize(shifts: Shift[], expenses: Expense[], p: Period) {
  const from = periodStart(p);
  const sh = shifts.filter((s) => s.date >= from);
  const ex = expenses.filter((e) => e.date >= from && !isReimbursed(e.cat));
  const gross = sh.reduce((a, s) => a + s.gross + s.tips, 0);
  const spent = ex.reduce((a, e) => a + e.amount, 0);
  const distance = sh.reduce((a, s) => a + km(s), 0);
  const time = sh.reduce((a, s) => a + hours(s.start, s.end), 0);
  const net = gross - spent;
  return {
    gross,
    spent,
    net,
    distance,
    time,
    shifts: sh.length,
    grossPerKm: distance ? gross / distance : null,
    netPerHour: time ? net / time : null,
    costPerKm: distance ? spent / distance : null,
  };
}

export type SeriesPoint = {
  key: string; // YYYY-MM-DD, or YYYY-MM for the all-time view
  label: string; // short axis label
  title: string; // full label for the tooltip
  gross: number; // earnings plus tips
  spent: number; // expenses (positive number)
  net: number;
};

/** Short weekday names from Monday and month names from January, in the UI language. */
export type DateNames = { weekdays: string[]; months: string[] };
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * One point for every day of the period (Monday to Sunday for the week, every
 * day of the month), or every month since the first entry for all time.
 * Days without entries are included with zeros.
 */
export function series(shifts: Shift[], expenses: Expense[], p: Period, names: DateNames): SeriesPoint[] {
  const keyOf = (date: string) => (p === "all" ? date.slice(0, 7) : date);
  const gross: Record<string, number> = {};
  const spent: Record<string, number> = {};
  shifts.forEach((s) => (gross[keyOf(s.date)] = (gross[keyOf(s.date)] || 0) + s.gross + s.tips));
  expenses
    .filter((e) => !isReimbursed(e.cat))
    .forEach((e) => (spent[keyOf(e.date)] = (spent[keyOf(e.date)] || 0) + e.amount));

  const now = new Date();
  const keys: string[] = [];

  if (p === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    for (let i = 0; i < 7; i++) {
      keys.push(iso(d));
      d.setDate(d.getDate() + 1);
    }
  } else if (p === "month") {
    const y = now.getFullYear();
    const m = now.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    for (let i = 1; i <= days; i++) keys.push(iso(new Date(y, m, i)));
  } else {
    const used = [...Object.keys(gross), ...Object.keys(spent)].sort();
    if (!used.length) return [];
    let [y, m] = used[0].split("-").map(Number);
    const endY = now.getFullYear();
    const endM = now.getMonth() + 1;
    while (y < endY || (y === endY && m <= endM)) {
      keys.push(`${y}-${String(m).padStart(2, "0")}`);
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }
  }

  return keys.map((key, i) => {
    const g = gross[key] || 0;
    const sp = spent[key] || 0;
    let label: string;
    let title: string;
    if (p === "all") {
      const [y, m] = key.split("-").map(Number);
      label = `${String(m).padStart(2, "0")}/${String(y).slice(2)}`;
      title = `${names.months[m - 1]} ${y}`;
    } else {
      const [y, m, d] = key.split("-").map(Number);
      const weekday = names.weekdays[(new Date(y, m - 1, d).getDay() + 6) % 7];
      label = p === "week" ? weekday : String(i + 1);
      title = `${weekday} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
    }
    return { key, label, title, gross: round2(g), spent: round2(sp), net: round2(g - sp) };
  });
}

type Interval = {
  closeDate: string;
  distance: number; // km driven between two full fill-ups (all driving)
  liters: number;
  cost: number;
  work: number; // km of that distance covered by logged shifts
};

/**
 * Full-tank method. Between two "filled to full" fuel entries that have an
 * odometer reading, all the liters added after the first one were burned
 * over the distance between them. Shift km inside the same odometer range
 * is work driving; the rest is personal.
 */
function fuelIntervals(shifts: Shift[], expenses: Expense[]): Interval[] {
  const fuel = expenses
    .filter((e) => e.cat === "fuel")
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.odometer || 0) - (b.odometer || 0) ||
        (a.id || 0) - (b.id || 0),
    );

  const anchors: number[] = [];
  fuel.forEach((e, i) => {
    if (e.fullTank && (e.odometer || 0) > 0) anchors.push(i);
  });

  const out: Interval[] = [];
  for (let k = 0; k < anchors.length - 1; k++) {
    const open = fuel[anchors[k]];
    const close = fuel[anchors[k + 1]];
    const between = fuel.slice(anchors[k] + 1, anchors[k + 1] + 1);
    const distance = (close.odometer || 0) - (open.odometer || 0);
    if (distance <= 0 || between.some((e) => !(e.liters > 0))) continue;

    const lo = open.odometer || 0;
    const hi = close.odometer || 0;
    const work = shifts.reduce(
      (a, s) => a + Math.max(0, Math.min(s.odoEnd, hi) - Math.max(s.odoStart, lo)),
      0,
    );

    out.push({
      closeDate: close.date,
      distance,
      liters: between.reduce((a, e) => a + e.liters, 0),
      cost: between.reduce((a, e) => a + e.amount, 0),
      work: Math.min(work, distance),
    });
  }
  return out;
}

export function fuelStats(shifts: Shift[], expenses: Expense[], p: Period) {
  const all = fuelIntervals(shifts, expenses);
  if (!all.length) return null;

  const from = periodStart(p);
  const inPeriod = all.filter((i) => i.closeDate >= from);
  const used = inPeriod.length ? inPeriod : all;
  const distance = used.reduce((a, i) => a + i.distance, 0);
  const liters = used.reduce((a, i) => a + i.liters, 0);
  const cost = used.reduce((a, i) => a + i.cost, 0);
  const work = used.reduce((a, i) => a + i.work, 0);

  return {
    intervals: used.length,
    usingAllTime: inPeriod.length === 0 && p !== "all",
    kmPerL: distance / liters,
    costPerKm: cost / distance,
    workShare: work / distance,
    personalKm: Math.max(0, distance - work),
  };
}
