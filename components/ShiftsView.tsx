"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Car, CirclePlus, Flag, History, Play, Save, Timer, Trash2, X } from "lucide-react";
import { addShift, removeShift } from "../lib/data";
import { useData } from "../lib/useData";
import { clearActiveShift, startShift, useActiveShift, useNow } from "../lib/active";
import { hours, km } from "../lib/stats";
import { brDate, hhmm, hm, hms, iso, money, nf, parseNum, today } from "../lib/format";

const DAY_MS = 24 * 60 * 60 * 1000;
const EMPTY_END = { o2: "", gross: "", tips: "" };
const failMsg = (err: unknown) =>
  `Couldn't save the shift: ${err instanceof Error ? err.message : String(err)}`;
const EMPTY_MANUAL = { date: "", gross: "", start: "", end: "", o1: "", o2: "", tips: "" };

export default function ShiftsView() {
  const { shifts, refresh } = useData();
  const { active, ready } = useActiveShift();
  const now = useNow(1000, !!active);

  const [startOdo, setStartOdo] = useState("");
  const [endForm, setEndForm] = useState(EMPTY_END);
  const [manual, setManual] = useState(EMPTY_MANUAL);
  const [msg, setMsg] = useState("");
  const [manualMsg, setManualMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setManual((p) => ({ ...p, date: today() }));
  }, []);

  const list = [...shifts].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));
  const lastOdo = list[0]?.odoEnd;

  async function begin(e: FormEvent) {
    e.preventDefault();
    const odo = parseNum(startOdo);
    if (!(odo > 0)) {
      setMsg("Enter the current odometer reading to start.");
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
      setMsg("Enter the current odometer reading.");
      return;
    }
    if (!endForm.gross.trim()) {
      setMsg("Enter your gross earnings (0 if none).");
      return;
    }
    const odoEnd = parseNum(endForm.o2);
    if (odoEnd < active.odoStart) {
      setMsg(`End odometer must be equal to or higher than the start odometer (${nf(active.odoStart, 0)} km).`);
      return;
    }
    if (Date.now() - active.startedAt >= DAY_MS) {
      setMsg("This shift has been open for more than 24 hours. Discard it and add it manually instead.");
      return;
    }
    const started = new Date(active.startedAt);
    setBusy(true);
    setMsg("Saving…");
    try {
      await addShift({
        date: iso(started),
        start: hhmm(started),
        end: hhmm(new Date()),
        odoStart: active.odoStart,
        odoEnd,
        gross: parseNum(endForm.gross),
        tips: parseNum(endForm.tips),
      });
      await clearActiveShift();
      await refresh();
      setEndForm(EMPTY_END);
      setMsg("Shift saved.");
    } catch (err) {
      setMsg(failMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function discard() {
    if (!confirm("Discard this shift without saving it?")) return;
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
    const missing = (
      [
        ["date", "the date"],
        ["gross", "gross earnings"],
        ["start", "the start time"],
        ["end", "the end time"],
        ["o1", "the start odometer"],
        ["o2", "the end odometer"],
      ] as const
    ).find(([k]) => !manual[k].trim());
    if (missing) {
      setManualMsg(`Enter ${missing[1]}.`);
      return;
    }
    const o1 = parseNum(manual.o1);
    const o2 = parseNum(manual.o2);
    if (o2 < o1) {
      setManualMsg("End odometer must be equal to or higher than the start odometer.");
      return;
    }
    setBusy(true);
    setManualMsg("Saving…");
    try {
      await addShift({
        date: manual.date,
        start: manual.start,
        end: manual.end,
        odoStart: o1,
        odoEnd: o2,
        gross: parseNum(manual.gross),
        tips: parseNum(manual.tips),
      });
      await refresh();
      setManualMsg("Shift saved.");
      setManual({ ...EMPTY_MANUAL, date: manual.date });
    } catch (err) {
      setManualMsg(failMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id?: number) {
    if (id == null || !confirm("Delete this shift?")) return;
    await removeShift(id);
    await refresh();
  }

  return (
    <>
      <h1>Shifts</h1>

      {ready && !active && (
        <div className="card">
          <form onSubmit={begin}>
            <label className="full">
              Odometer now (km)
              <input
                inputMode="decimal"
                placeholder={lastOdo ? `Last shift ended at ${nf(lastOdo, 0)}` : "e.g. 45230"}
                value={startOdo}
                onChange={(e) => setStartOdo(e.target.value)}
                required
              />
            </label>
            <button className="btn full" type="submit">
              <Play size={18} aria-hidden />
              Start shift
            </button>
          </form>
        </div>
      )}

      {ready && active && (
        <>
          <div className="card hero">
            <div className="lbl">
              <Timer size={16} aria-hidden />
              Shift in progress
            </div>
            <div className="big" aria-live="off">
              {hms(now - active.startedAt)}
            </div>
            <div className="lbl">
              Started at {hhmm(new Date(active.startedAt))} · odometer {nf(active.odoStart, 0)} km
            </div>
          </div>
          <div className="card" style={{ marginTop: 10 }}>
            <form onSubmit={end} noValidate>
              <label>
                Odometer now (km)
                <input inputMode="decimal" value={endForm.o2} onChange={setEnd("o2")} required />
              </label>
              <label>
                Gross earnings (R$)
                <input
                  inputMode="decimal"
                  placeholder="0,00"
                  value={endForm.gross}
                  onChange={setEnd("gross")}
                  required
                />
              </label>
              <label className="full">
                Tips (R$)
                <input inputMode="decimal" placeholder="0,00" value={endForm.tips} onChange={setEnd("tips")} />
              </label>
              <button className="btn full" type="submit" disabled={busy}>
                <Flag size={18} aria-hidden />
                End shift
              </button>
              <button className="btn alt full" type="button" onClick={discard}>
                <X size={18} aria-hidden />
                Discard shift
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
          Add a past shift manually
        </summary>
        <form onSubmit={addManual} noValidate>
          <label>
            Date
            <input type="date" value={manual.date} onChange={setMan("date")} required />
          </label>
          <label>
            Gross earnings (R$)
            <input inputMode="decimal" placeholder="0,00" value={manual.gross} onChange={setMan("gross")} required />
          </label>
          <label>
            Start time
            <input type="time" value={manual.start} onChange={setMan("start")} required />
          </label>
          <label>
            End time
            <input type="time" value={manual.end} onChange={setMan("end")} required />
          </label>
          <label>
            Odometer at start (km)
            <input inputMode="decimal" value={manual.o1} onChange={setMan("o1")} required />
          </label>
          <label>
            Odometer at end (km)
            <input inputMode="decimal" value={manual.o2} onChange={setMan("o2")} required />
          </label>
          <label className="full">
            Tips (R$)
            <input inputMode="decimal" placeholder="0,00" value={manual.tips} onChange={setMan("tips")} />
          </label>
          <button className="btn full" type="submit" disabled={busy}>
            <Save size={18} aria-hidden />
            Save shift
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
        History
      </h2>
      <div className="card">
        {list.length === 0 && <div className="empty">No shifts yet. Start your first one above.</div>}
        {list.map((x) => (
          <div className="row" key={x.id}>
            <span className="rico" aria-hidden>
              <Car size={18} />
            </span>
            <div className="grow">
              {brDate(x.date)}
              <small>
                {x.start}–{x.end} · {hm(hours(x.start, x.end))} · {nf(km(x))} km
              </small>
              <button className="del" onClick={() => remove(x.id)}>
                <Trash2 size={14} aria-hidden />
                Delete
              </button>
            </div>
            <div className="r">
              {money(x.gross + x.tips)}
              <small>{x.tips ? `incl. ${money(x.tips)} tips` : ""}</small>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
