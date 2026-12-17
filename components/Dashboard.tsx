"use client";

import { useState } from "react";
import {
  CalendarCheck,
  ChartColumn,
  Clock,
  Coffee,
  Coins,
  Fuel,
  Gauge,
  Percent,
  Receipt,
  Route,
  TrendingDown,
  TrendingUp,
  User,
  UtensilsCrossed,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useData } from "../lib/useData";
import { series, fuelStats, periodStart, summarize, type Period } from "../lib/stats";
import { hm, money, nf } from "../lib/format";
import { useI18n } from "../lib/i18n";
import type { Category } from "../lib/types";
import ProfitChart from "./ProfitChart";

const PERIODS: Period[] = ["week", "month", "all"];

export default function Dashboard() {
  const { t } = useI18n();
  const d = t.dashboard;
  const { shifts, expenses } = useData();
  const [period, setPeriod] = useState<Period>("week");
  const s = summarize(shifts, expenses, period);
  const data = series(shifts, expenses, period, t);
  const fuel = fuelStats(shifts, expenses, period);

  const from = periodStart(period);
  const spentOn = (cat: Category) =>
    expenses.filter((e) => e.cat === cat && e.date >= from).reduce((a, e) => a + e.amount, 0);

  const stats: [string, string][] = [
    [d.gross, money(s.gross)],
    [d.expenses, money(s.spent)],
    [d.distance, `${nf(s.distance)} km`],
    [d.timeDriving, hm(s.time)],
    [d.grossPerKm, s.grossPerKm == null ? "–" : money(s.grossPerKm)],
    [d.netPerHour, s.netPerHour == null ? "–" : money(s.netPerHour)],
    [d.costPerKm, s.costPerKm == null ? "–" : money(s.costPerKm)],
    [d.shifts, String(s.shifts)],
    [d.caffeine, money(spentOn("caffeine"))],
    [d.caffeinePerShift, s.shifts ? money(spentOn("caffeine") / s.shifts) : "–"],
    [d.meals, money(spentOn("food"))],
    [d.mealsPerShift, s.shifts ? money(spentOn("food") / s.shifts) : "–"],
  ];

  const fuelCards: [string, string, LucideIcon][] = fuel
    ? [
        [d.fuelEconomy, `${nf(fuel.kmPerL)} km/l`],
        [d.fuelCostOfWork, money(s.distance * fuel.costPerKm)],
        [d.workShare, `${nf(fuel.workShare * 100, 0)}%`],
        [d.personalKm, `${nf(fuel.personalKm)} km`],
      ]
    : [];

  return (
    <>
      <h1>{d.title}</h1>
      <div className="seg">
        {PERIODS.map((p) => (
          <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p)}>
            {d.periods[p]}
          </button>
        ))}
      </div>
      <div className="card hero">
        <div className="lbl">
          {s.net < 0 ? <TrendingDown size={16} aria-hidden /> : <TrendingUp size={16} aria-hidden />}
          {d.netProfit}
        </div>
        <div className={`big ${s.net < 0 ? "neg" : "pos"}`}>{money(s.net)}</div>
      </div>
      <div className="grid">
        {stats.map(([label, value, Icon]) => (
          <div className="card stat" key={label}>
            <Icon className="ico" size={18} aria-hidden />
            <div className="v">{value}</div>
            <div className="l">{label}</div>
          </div>
        ))}
      </div>

      <h2>
        <Fuel size={18} aria-hidden />
        {d.fuel}
      </h2>
      {fuel ? (
        <>
          <div className="grid" style={{ marginTop: 0 }}>
            {fuelCards.map(([label, value, Icon]) => (
              <div className="card stat" key={label}>
                <Icon className="ico" size={18} aria-hidden />
                <div className="v">{value}</div>
                <div className="l">{label}</div>
              </div>
            ))}
          </div>
          <div className="msg">{d.fuelBasis(fuel.intervals, fuel.usingAllTime)}</div>
        </>
      ) : (
        <div className="card">
          <div className="empty">{d.fuelEmpty}</div>
        </div>
      )}

      <h2>
        <ChartColumn size={18} aria-hidden />
        {d.chartTitle(period === "all")}
      </h2>
      <div className="card">
        <ProfitChart data={data} />
      </div>
    </>
  );
}
