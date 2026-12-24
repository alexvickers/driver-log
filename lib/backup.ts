import db from "./db";
import type { Expense, Shift } from "./types";

const KEY = "backup";
export const BACKUP_EVENT = "driverlog:backup";

/** Stored after every backup: when it happened and how many entries it held. */
export type BackupInfo = { at: number; count: number } | null;

type Plain<T> = Omit<T, "id" | "uuid" | "dirty" | "deleted" | "updatedAt">;

/** Live (not deleted) rows without the sync bookkeeping, as stored in backup files. */
export async function liveShifts(): Promise<Plain<Shift>[]> {
  const rows = await db.shifts.toArray();
  return rows
    .filter((r) => !r.deleted)
    .map(({ date, start, end, odoStart, odoEnd, gross, tips, caffeine, cigarettes }) => ({
      date,
      start,
      end,
      odoStart,
      odoEnd,
      gross,
      tips,
      ...(caffeine ? { caffeine } : {}),
      ...(cigarettes ? { cigarettes } : {}),
    }));
}

export async function liveExpenses(): Promise<Plain<Expense>[]> {
  const rows = await db.expenses.toArray();
  return rows
    .filter((r) => !r.deleted)
    .map(({ date, cat, amount, liters, odometer, fullTank }) => ({ date, cat, amount, liters, odometer, fullTank }));
}

export async function getBackupInfo(): Promise<BackupInfo> {
  const row = await db.meta.get(KEY);
  return (row?.value as BackupInfo | undefined) ?? null;
}

export async function countEntries() {
  const [s, e] = await Promise.all([db.shifts.toArray(), db.expenses.toArray()]);
  return s.filter((r) => !r.deleted).length + e.filter((r) => !r.deleted).length;
}

export async function markBackedUp() {
  const count = await countEntries();
  await db.meta.put({ key: KEY, value: { at: Date.now(), count } });
  window.dispatchEvent(new Event(BACKUP_EVENT));
}

/**
 * Builds the backup file ahead of time. The share sheet has to be opened
 * straight from a tap, and iOS can refuse it if the file is still being
 * built when the tap arrives.
 */
export async function prepareBackup(): Promise<File> {
  const [shifts, expenses] = await Promise.all([liveShifts(), liveExpenses()]);
  const name = `driver-log-${new Date().toISOString().slice(0, 10)}.json`;
  return new File([JSON.stringify({ shifts, expenses }, null, 2)], name, {
    type: "application/json",
  });
}

/** Opens the share sheet (Save to Files, iCloud Drive, AirDrop, email...) or downloads the file. */
export async function shareOrDownload(file: File, title: string): Promise<"shared" | "downloaded" | "cancelled"> {
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch (err) {
      if ((err as DOMException)?.name === "AbortError") return "cancelled";
      // any other failure: fall back to a plain download
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(url);
  return "downloaded";
}
