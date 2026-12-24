"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { History, Save, Trash2 } from "lucide-react";
import { addExpense, removeExpense } from "../lib/data";
import { CATEGORY_ICONS } from "./categoryIcons";
import { useData } from "../lib/useData";
import { brDate, money, nf, parseNum, today } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { SELECTABLE_CATEGORIES, isReimbursed, type Category } from "../lib/types";

const EMPTY = { date: "", amount: "", cat: "fuel", liters: "", odo: "", full: true };
type TextField = "date" | "amount" | "cat" | "liters" | "odo";

export default function ExpensesView() {
  const { t } = useI18n();
  const te = t.expenses;
  const { expenses, refresh } = useData();
  const [f, setF] = useState(EMPTY);

  useEffect(() => {
    setF((p) => ({ ...p, date: today() }));
  }, []);

  const set = (k: TextField) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const isFuel = f.cat === "fuel";

  async function submit(e: FormEvent) {
    e.preventDefault();
    await addExpense({
      date: f.date,
      cat: f.cat as Category,
      amount: parseNum(f.amount),
      liters: isFuel ? parseNum(f.liters) : 0,
      odometer: isFuel ? parseNum(f.odo) : 0,
      fullTank: isFuel ? f.full : false,
    });
    await refresh();
    setF({ ...EMPTY, date: f.date, cat: f.cat });
  }

  async function remove(id?: number) {
    if (id == null || !confirm(te.confirmDelete)) return;
    await removeExpense(id);
    await refresh();
  }

  const list = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <h1>{te.title}</h1>
      <div className="card">
        <form onSubmit={submit}>
          <label>
            {t.common.date}
            <input type="date" value={f.date} onChange={set("date")} required />
          </label>
          <label>
            {te.amount}
            <input inputMode="decimal" placeholder={t.common.zeroMoney} value={f.amount} onChange={set("amount")} required />
          </label>
          <label>
            {te.category}
            <select value={f.cat} onChange={set("cat")}>
              {SELECTABLE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t.categories[c]}
                </option>
              ))}
            </select>
          </label>
          {isFuel && (
            <>
              <label>
                {te.liters}
                <input inputMode="decimal" placeholder="0" value={f.liters} onChange={set("liters")} />
              </label>
              <label>
                {te.odometer}
                <input inputMode="decimal" value={f.odo} onChange={set("odo")} />
              </label>
              <label
                className="full"
                style={{ flexDirection: "row", alignItems: "center", gap: 8, color: "var(--ink)" }}
              >
                <input
                  type="checkbox"
                  checked={f.full}
                  onChange={(e) => setF((p) => ({ ...p, full: e.target.checked }))}
                  style={{ width: "auto" }}
                />
                {te.filledToFull}
              </label>
            </>
          )}
          <button className="btn full" type="submit">
            <Save size={18} aria-hidden />
            {te.save}
          </button>
        </form>
        {isFuel && (
          <div className="msg">{te.fuelHint}</div>
        )}
      </div>
      <h2>
        <History size={18} aria-hidden />
        {t.common.history}
      </h2>
      <div className="card">
        {list.length === 0 && <div className="empty">{te.empty}</div>}
        {list.map((x) => {
          const Icon = CATEGORY_ICONS[x.cat] ?? CATEGORY_ICONS.other;
          return (
            <div className="row" key={x.id}>
              <span className="rico" aria-hidden>
                <Icon size={18} />
              </span>
              <div className="grow">
                {brDate(x.date)}
                <small>
                  {t.categories[x.cat] ?? x.cat}
                  {x.liters ? ` · ${nf(x.liters)} L` : ""}
                  {x.odometer ? ` · ${nf(x.odometer, 0)} km` : ""}
                  {x.cat === "fuel" && x.fullTank ? ` · ${te.fullTank}` : ""}
                  {isReimbursed(x.cat) ? ` · ${te.reimbursed}` : ""}
                </small>
                <button className="del" onClick={() => remove(x.id)}>
                  <Trash2 size={14} aria-hidden />
                  {t.common.delete}
                </button>
              </div>
              <div className="r">{money(x.amount)}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
