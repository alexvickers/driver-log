"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { DatabaseBackup, FileSpreadsheet, HardDriveDownload, ShieldAlert, Upload } from "lucide-react";
import CloudSync from "./CloudSync";
import { useI18n } from "../lib/i18n";
import { replaceAllData } from "../lib/data";
import {
  BACKUP_EVENT,
  countEntries,
  getBackupInfo,
  liveExpenses,
  liveShifts,
  markBackedUp,
  prepareBackup,
  shareOrDownload,
  type BackupInfo,
} from "../lib/backup";
import { CATEGORIES, type Category, type Expense, type Shift } from "../lib/types";

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
const stamp = () => new Date().toISOString().slice(0, 10);

export default function BackupView() {
  const { t, locale } = useI18n();
  const tb = t.backup;
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<BackupInfo>(null);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [f, i, t] = await Promise.all([prepareBackup(), getBackupInfo(), countEntries()]);
    setFile(f);
    setInfo(i);
    setTotal(t);
    setLoaded(true);
  }, []);

  useEffect(() => {
    void load();
    window.addEventListener(BACKUP_EVENT, load);
    return () => window.removeEventListener(BACKUP_EVENT, load);
  }, [load]);

  async function saveBackup() {
    if (!file) return;
    const result = await shareOrDownload(file, tb.shareTitle); // must run straight from the tap
    if (result === "cancelled") {
      setMsg(tb.cancelled);
      return;
    }
    await markBackedUp();
    setMsg(result === "shared" ? tb.shared : tb.downloaded);
  }

  async function exportCsv() {
    const [shifts, expenses] = await Promise.all([liveShifts(), liveExpenses()]);
    const rows = ["type,date,start,end,odo_start,odo_end,gross,tips,category,amount,liters,odometer,full_tank"];
    shifts.forEach((s) =>
      rows.push(["shift", s.date, s.start, s.end, s.odoStart, s.odoEnd, s.gross, s.tips, "", "", "", "", ""].map(q).join(",")),
    );
    expenses.forEach((e) =>
      rows.push(
        ["expense", e.date, "", "", "", "", "", "", e.cat, e.amount, e.liters, e.odometer ?? "", e.fullTank ? "yes" : ""]
          .map(q)
          .join(","),
      ),
    );
    download(`driver-log-${stamp()}.csv`, rows.join("\n"), "text/csv");
    setMsg(tb.csvDone);
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    try {
      const d = JSON.parse(await picked.text()) as { shifts?: unknown; expenses?: unknown };
      if (!Array.isArray(d.shifts) || !Array.isArray(d.expenses)) throw new Error("bad shape");
      if (!confirm(tb.confirmRestore)) return;
      const shifts: Shift[] = d.shifts.map((s: Record<string, unknown>) => ({
        date: str(s.date),
        start: str(s.start),
        end: str(s.end),
        odoStart: num(s.odoStart),
        odoEnd: num(s.odoEnd),
        gross: num(s.gross),
        tips: num(s.tips),
        ...(num(s.caffeine) > 0 ? { caffeine: num(s.caffeine) } : {}),
        ...(num(s.cigarettes) > 0 ? { cigarettes: num(s.cigarettes) } : {}),
      }));
      const expenses: Expense[] = d.expenses.map((x: Record<string, unknown>) => ({
        date: str(x.date),
        cat: (str(x.cat) in CATEGORIES ? str(x.cat) : "other") as Category,
        amount: num(x.amount),
        liters: num(x.liters),
        odometer: num(x.odometer),
        fullTank: x.fullTank === true,
      }));
      await replaceAllData(shifts, expenses);
      await markBackedUp(); // the data now matches the file it came from
      setMsg(tb.restored(shifts.length, expenses.length));
    } catch {
      setMsg(tb.invalid);
    }
  }

  return (
    <>
      <h2>
        <DatabaseBackup size={18} aria-hidden />
        {tb.title}
      </h2>

      <CloudSync />

      <div className="card">
        <p style={{ marginTop: 0 }}>
          <ShieldAlert size={18} aria-hidden className="neg inline" />{" "}
          <strong>{tb.onlyOnPhone}</strong> {tb.onlyOnPhoneDetail}
        </p>
        {loaded && (
          <p className="msg" style={{ marginTop: 0 }}>
            {info
              ? tb.lastBackup(
                  new Date(info.at).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" }),
                  Math.max(0, total - info.count),
                )
              : tb.noBackup(total)}
          </p>
        )}
        <div className="grid">
          <button className="btn full" onClick={saveBackup} disabled={!file}>
            <HardDriveDownload size={18} aria-hidden />
            {tb.save}
          </button>
          <button className="btn alt" onClick={exportCsv}>
            <FileSpreadsheet size={18} aria-hidden />
            {tb.exportCsv}
          </button>
          <button className="btn alt" onClick={() => fileRef.current?.click()}>
            <Upload size={18} aria-hidden />
            {tb.restore}
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importJson} />
        {msg && (
          <div className="msg" role="status">
            {msg}
          </div>
        )}
      </div>
    </>
  );
}
