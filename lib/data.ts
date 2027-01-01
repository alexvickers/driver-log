import db from "./db";
import { uuid } from "./uuid";
import { DATA_EVENT } from "./events";
import type { Expense, Shift } from "./types";

type SyncFields = "id" | "uuid" | "dirty" | "deleted" | "updatedAt";
export type NewShift = Omit<Shift, SyncFields>;
export type NewExpense = Omit<Expense, SyncFields>;

const stamp = () => ({
  uuid: uuid(),
  dirty: 1,
  deleted: 0,
  updatedAt: Date.now(),
});

const touched = () => ({ deleted: 1, dirty: 1, updatedAt: Date.now() });
const notify = () => window.dispatchEvent(new Event(DATA_EVENT));

export async function addShift(s: NewShift) {
  await db.shifts.add({ ...s, ...stamp() });
  notify();
}

export async function addExpense(e: NewExpense) {
  await db.expenses.add({ ...e, ...stamp() });
  notify();
}

/** Changes fields of a saved shift and queues it for the next sync. */
export async function updateShift(id: number, changes: Partial<NewShift>) {
  await db.shifts.update(id, { ...changes, dirty: 1, updatedAt: Date.now() });
  notify();
}

/** Deletes are soft: the row stays until the deletion has been pushed to the cloud. */
export async function removeShift(id: number) {
  await db.shifts.update(id, touched());
  notify();
}

export async function removeExpense(id: number) {
  await db.expenses.update(id, touched());
  notify();
}

/** Used by "Restore backup": everything currently stored is replaced. */
export async function replaceAllData(shifts: NewShift[], expenses: NewExpense[]) {
  await db.transaction("rw", db.shifts, db.expenses, async () => {
    await db.shifts.toCollection().modify(touched());
    await db.expenses.toCollection().modify(touched());
    await db.shifts.bulkAdd(shifts.map((s) => ({ ...s, ...stamp() })));
    await db.expenses.bulkAdd(expenses.map((e) => ({ ...e, ...stamp() })));
  });
  notify();
}
