"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Car, CirclePlus, Flag, HandCoins, History, Play, Save, Timer, Trash2, X } from "lucide-react";
import ShiftExtras, { ExtrasSummary } from "./ShiftExtras";
import ShiftTip from "./ShiftTip";
import { addShift, removeShift } from "../lib/data";
import { useData } from "../lib/useData";
import { clearActiveShift, setExtrasOpen, startShift, useActiveShift, useNow } from "../lib/active";
import { useSecretTap } from "../lib/useSecretTap";
import { hours, km } from "../lib/stats";
import { brDate, hhmm, hm, hms, iso, money, nf, parseNum, today } from "../lib/format";
import { useI18n } from "../lib/i18n";

const DAY_MS = 24 * 60 * 60 * 1000;
const EMPTY_END = { o2: "", gross: "" };
const reason = (err: unknown) => (err instanceof Error ? err.message : String(err));
const EMPTY_MANUAL = { date: "", gross: "", start: "", end: "", o1: "", o2: "" };

export default function ShiftsView() {
  const { t } = useI18n();
  const ts = t.shifts;
  const { shifts, refresh } = useData();
  const { active, ready } = useActiveShift();
  const now = useNow(1000, !!active);

  const [startOdo, setStartOdo] = useState("");
  const [endForm, setEndForm] = useState(EMPTY_END);
  const [manual, setManual] = useState(EMPTY_MANUAL);
  const [msg, setMsg] = useState("");
  const [manualMsg, setManualMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [tipFor, setTipFor] = useState<number | null>(null); // shift whose tip form is open
  // During a shift the hidden counter stays open until it's hidden again or the
  // shift ends. Without one, the reveal only lasts while this page is open.
  const [peek, setPeek] = useState(false);
  const extrasOpen = active ? !!active.extrasOpen : peek;
  const secretTap = useSecretTap(() => {
    if (active) void setExtrasOpen(!extrasOpen);
    else setPeek(!peek);
  });

  useEffect(() => {
    setManual((p) => ({ ...p, date: today() }));
  }, []);

  const list = [...shifts].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));
  const lastOdo = list[0]?.odoEnd;

  async function begin(e: FormEvent) {
    e.preventDefault();
    const odo = parseNum(startOdo);
    if (!(odo > 0)) {
      setMsg(ts.enterOdoToStart);
      return;
    }
    await startShift(odo);
    setStartOdo("");
    setMsg("");
  }

  async function end(e: FormEvent) {
    e.preventDefault();
    if (!active || busy) return;
    if (!endForm.o2.trim()) {
      setMsg(ts.enterOdo);
      return;
    }
    if (!endForm.gross.trim()) {
      setMsg(ts.enterGross);
      return;
    }
    const odoEnd = parseNum(endForm.o2);
    if (odoEnd < active.odoStart) {
      setMsg(ts.endBelowStartWithOdo(nf(active.odoStart, 0)));
      return;
    }
    if (Date.now() - active.startedAt >= DAY_MS) {
      setMsg(ts.tooLong);
      return;
    }
    const started = new Date(active.startedAt);
    setBusy(true);
    setMsg(t.common.saving);
    try {
      await addShift({
        date: iso(started),
        start: hhmm(started),
        end: hhmm(new Date()),
        odoStart: active.odoStart,
        odoEnd,
        gross: parseNum(endForm.gross),
        tips: 0,
        ...(active.caffeine ? { caffeine: active.caffeine } : {}),
        ...(active.cigarettes ? { cigarettes: active.cigarettes } : {}),
      });
      await clearActiveShift();
      await refresh();
      setEndForm(EMPTY_END);
      setMsg(ts.saved);
    } catch (err) {
      setMsg(ts.saveFailed(reason(err)));
    } finally {
      setBusy(false);
    }
  }

  async function discard() {
    if (!confirm(ts.confirmDiscard)) return;
    await clearActiveShift();
    setMsg("");
  }

  const setEnd = (k: keyof typeof EMPTY_END) => (e: ChangeEvent<HTMLInputElement>) =>
    setEndForm((p) => ({ ...p, [k]: e.target.value }));

  const setMan = (k: keyof typeof EMPTY_MANUAL) => (e: ChangeEvent<HTMLInputElement>) =>
    setManual((p) => ({ ...p, [k]: e.target.value }));

  async function addManual(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const missing = (["date", "gross", "start", "end", "o1", "o2"] as const).find((k) => !manual[k].trim());
    if (missing) {
      setManualMsg(ts.missing[missing]);
      return;
    }
    const o1 = parseNum(manual.o1);
    const o2 = parseNum(manual.o2);
    if (o2 < o1) {
      setManualMsg(ts.endBelowStart);
      return;
    }
    setBusy(true);
    setManualMsg(t.common.saving);
    try {
      await addShift({
        date: manual.date,
        start: manual.start,
        end: manual.end,
        odoStart: o1,
        odoEnd: o2,
        gross: parseNum(manual.gross),
        tips: 0,
      });
      await refresh();
      setManualMsg(ts.saved);
      setManual({ ...EMPTY_MANUAL, date: manual.date });
    } catch (err) {
      setManualMsg(ts.saveFailed(reason(err)));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id?: number) {
    if (id == null || !confirm(ts.confirmDelete)) return;
    await removeShift(id);
    await refresh();
  }

  return (
    <>
      <h1 className="secret" onPointerDown={secretTap}>{ts.title}</h1>

      {ready && !active && peek && <ShiftExtras active={null} />}
      {ready && !active && (
        <div className="card">
          <form onSubmit={begin}>
            <label className="full">
              {ts.odometerNow}
              <input
                inputMode="decimal"
                placeholder={lastOdo ? ts.lastEndedAt(nf(lastOdo, 0)) : ts.odoExample}
                value={startOdo}
                onChange={(e) => setStartOdo(e.target.value)}
                required
              />
            </label>
            <button className="btn full" type="submit">
              <Play size={18} aria-hidden />
              {ts.startShift}
            </button>
          </form>
        </div>
      )}

      {ready && active && (
        <>
          <div className="card hero">
            <div className="lbl">
              <Timer size={16} aria-hidden />
              {ts.inProgress}
            </div>
            <div className="big" aria-live="off">
              {hms(now - active.startedAt)}
            </div>
            <div className="lbl">
              {ts.startedAt(hhmm(new Date(active.startedAt)), nf(active.odoStart, 0))}
            </div>
          </div>
          {extrasOpen && <ShiftExtras active={active} />}
          <div className="card" style={{ marginTop: 10 }}>
            <form onSubmit={end} noValidate>
              <label>
                {ts.odometerNow}
                <input inputMode="decimal" value={endForm.o2} onChange={setEnd("o2")} required />
              </label>
              <label>
                {ts.gross}
                <input
                  inputMode="decimal"
                  placeholder={t.common.zeroMoney}
                  value={endForm.gross}
                  onChange={setEnd("gross")}
                  required
                />
              </label>
              <button className="btn full" type="submit" disabled={busy}>
                <Flag size={18} aria-hidden />
                {ts.endShift}
              </button>
              <button className="btn alt full" type="button" onClick={discard}>
                <X size={18} aria-hidden />
                {ts.discardShift}
              </button>
            </form>
          </div>
        </>
      )}

      {msg && (
        <div className="msg" role="status">
          {msg}
        </div>
      )}

      <details className="card" style={{ marginTop: 14 }}>
        <summary>
          <CirclePlus size={18} aria-hidden />
          {ts.addManually}
        </summary>
        <form onSubmit={addManual} noValidate>
          <label>
            {t.common.date}
            <input type="date" value={manual.date} onChange={setMan("date")} required />
          </label>
          <label>
            {ts.gross}
            <input
              inputMode="decimal"
              placeholder={t.common.zeroMoney}
              value={manual.gross}
              onChange={setMan("gross")}
              required
            />
          </label>
          <label>
            {ts.startTime}
            <input type="time" value={manual.start} onChange={setMan("start")} required />
          </label>
          <label>
            {ts.endTime}
            <input type="time" value={manual.end} onChange={setMan("end")} required />
          </label>
          <label>
            {ts.odoStart}
            <input inputMode="decimal" value={manual.o1} onChange={setMan("o1")} required />
          </label>
          <label>
            {ts.odoEnd}
            <input inputMode="decimal" value={manual.o2} onChange={setMan("o2")} required />
          </label>
          <button className="btn full" type="submit" disabled={busy}>
            <Save size={18} aria-hidden />
            {ts.saveShift}
          </button>
          {manualMsg && (
            <div className="msg full" role="status">
              {manualMsg}
            </div>
          )}
        </form>
      </details>

      <h2>
        <History size={18} aria-hidden />
        {t.common.history}
      </h2>
      <div className="card">
        {list.length === 0 && <div className="empty">{ts.empty}</div>}
        {list.map((x) => (
          <div className={tipFor === x.id ? "row wrap" : "row"} key={x.id}>
            <span className="rico" aria-hidden>
              <Car size={18} />
            </span>
            <div className="grow">
              {brDate(x.date)}
              <small>
                {x.start}–{x.end} · {hm(hours(x.start, x.end))} · {nf(km(x))} km
              </small>
              {extrasOpen && <ExtrasSummary shift={x} />}
              <div className="acts">
                <button
                  className="del"
                  aria-expanded={tipFor === x.id}
                  onClick={() => setTipFor(tipFor === x.id ? null : (x.id ?? null))}
                >
                  <HandCoins size={14} aria-hidden />
                  {x.tips ? ts.editTip : ts.addTip}
                </button>
                <button className="del" onClick={() => remove(x.id)}>
                  <Trash2 size={14} aria-hidden />
                  {t.common.delete}
                </button>
              </div>
            </div>
            <div className="r">
              {money(x.gross + x.tips)}
              <small>{x.tips ? ts.inclTips(money(x.tips)) : ""}</small>
            </div>
            {tipFor === x.id && <ShiftTip shift={x} onSaved={refresh} onClose={() => setTipFor(null)} />}
          </div>
        ))}
      </div>
    </>
  );
}
