"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { FileSpreadsheet, HardDriveDownload, ShieldAlert, Upload } from "lucide-react";
import CloudSync from "./CloudSync";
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
    const result = await shareOrDownload(file); // must run straight from the tap
    if (result === "cancelled") {
      setMsg("Backup cancelled. Nothing was saved.");
      return;
    }
    await markBackedUp();
    setMsg(
      result === "shared"
        ? "Backup saved. Keep it somewhere outside this phone, like iCloud Drive."
        : "Backup downloaded to your device.",
    );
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
    setMsg("CSV downloaded. It's for spreadsheets and can't be restored into the app.");
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    try {
      const d = JSON.parse(await picked.text()) as { shifts?: unknown; expenses?: unknown };
      if (!Array.isArray(d.shifts) || !Array.isArray(d.expenses)) throw new Error("bad shape");
      if (!confirm("Replace all current data with this backup?")) return;
      const shifts: Shift[] = d.shifts.map((s: Record<string, unknown>) => ({
        date: str(s.date),
        start: str(s.start),
        end: str(s.end),
        odoStart: num(s.odoStart),
        odoEnd: num(s.odoEnd),
        gross: num(s.gross),
        tips: num(s.tips),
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
      setMsg(`Restored ${shifts.length} shifts and ${expenses.length} expenses.`);
    } catch {
      setMsg("That file is not a valid backup. Choose a JSON file saved from Driver Log.");
    }
  }

  return (
    <>
      <h1>Backup</h1>

      <CloudSync />

      <div className="card">
        <p style={{ marginTop: 0 }}>
          <ShieldAlert size={18} aria-hidden className="neg inline" />{" "}
          <strong>Your data exists only on this phone.</strong> Deleting the app icon from the home screen, clearing
          Safari data, or losing the phone erases it for good. Back up before any of those, and save the file outside
          the phone (iCloud Drive works well).
        </p>
        {loaded && (
          <p className="msg" style={{ marginTop: 0 }}>
            {info
              ? `Last backup: ${new Date(info.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}. ${Math.max(0, total - info.count)} new ${total - info.count === 1 ? "entry" : "entries"} since.`
              : `No backup yet. ${total} ${total === 1 ? "entry is" : "entries are"} not backed up.`}
          </p>
        )}
        <div className="grid">
          <button className="btn full" onClick={saveBackup} disabled={!file}>
            <HardDriveDownload size={18} aria-hidden />
            Save backup
          </button>
          <button className="btn alt" onClick={exportCsv}>
            <FileSpreadsheet size={18} aria-hidden />
            Export CSV
          </button>
          <button className="btn alt" onClick={() => fileRef.current?.click()}>
            <Upload size={18} aria-hidden />
            Restore backup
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
