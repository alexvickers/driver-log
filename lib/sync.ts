import { useEffect, useState } from "react";
import db from "./db";
import { SYNC_EVENT } from "./events";
import { supabase } from "./supabase";

type Row = Record<string, unknown>;

/** The small part of a Dexie table that sync needs. */
interface SyncTable {
  where(index: string): {
    equals(value: unknown): { toArray(): Promise<Row[]>; first(): Promise<Row | undefined> };
  };
  get(id: number): Promise<Row | undefined>;
  update(id: number, changes: Row): Promise<number>;
  delete(id: number): Promise<void>;
  add(obj: Row): Promise<unknown>;
}

type TableName = "shifts" | "expenses";

const num = (v: unknown) => Number(v) || 0;

const CONFIG: Record<
  TableName,
  { table: SyncTable; toRow: (r: Row) => Row; fromRow: (r: Row) => Row }
> = {
  shifts: {
    table: db.shifts as unknown as SyncTable,
    toRow: (r) => ({
      id: r.uuid,
      date: r.date,
      start_time: r.start,
      end_time: r.end,
      odo_start: num(r.odoStart),
      odo_end: num(r.odoEnd),
      gross: num(r.gross),
      tips: num(r.tips),
      deleted: !!r.deleted,
    }),
    fromRow: (r) => ({
      date: String(r.date),
      start: String(r.start_time),
      end: String(r.end_time),
      odoStart: num(r.odo_start),
      odoEnd: num(r.odo_end),
      gross: num(r.gross),
      tips: num(r.tips),
    }),
  },
  expenses: {
    table: db.expenses as unknown as SyncTable,
    toRow: (r) => ({
      id: r.uuid,
      date: r.date,
      cat: r.cat,
      amount: num(r.amount),
      liters: num(r.liters),
      odometer: num(r.odometer),
      full_tank: r.fullTank === true,
      deleted: !!r.deleted,
    }),
    fromRow: (r) => ({
      date: String(r.date),
      cat: String(r.cat),
      amount: num(r.amount),
      liters: num(r.liters),
      odometer: num(r.odometer),
      fullTank: r.full_tank === true,
    }),
  },
};

const NAMES: TableName[] = ["shifts", "expenses"];
const CURSOR_KEY = "syncCursor";
const PAGE = 1000;
const BATCH = 200;

export type SyncStatus = {
  configured: boolean; // Supabase variables present
  ready: boolean; // auth state known
  email: string | null; // signed-in user
  syncing: boolean;
  lastSync: number | null;
  error: string | null;
  pending: number; // local changes not pushed yet
};

const STATUS_EVENT = "driverlog:syncstatus";

let status: SyncStatus = {
  configured: !!supabase,
  ready: false,
  email: null,
  syncing: false,
  lastSync: null,
  error: null,
  pending: 0,
};

export function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch };
  if (typeof window !== "undefined") window.dispatchEvent(new Event(STATUS_EVENT));
}

export function useSyncStatus() {
  const [s, setS] = useState(status);
  useEffect(() => {
    const update = () => setS(status);
    window.addEventListener(STATUS_EVENT, update);
    update();
    return () => window.removeEventListener(STATUS_EVENT, update);
  }, []);
  return s;
}

export async function pendingCount() {
  const counts = await Promise.all(
    NAMES.map(async (n) => (await CONFIG[n].table.where("dirty").equals(1).toArray()).length),
  );
  return counts.reduce((a, b) => a + b, 0);
}

const message = (e: unknown) =>
  e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as Row).message) : "Sync failed";

async function push(name: TableName) {
  if (!supabase) return;
  const { table, toRow } = CONFIG[name];
  const rows = await table.where("dirty").equals(1).toArray();
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const { error } = await supabase.from(name).upsert(chunk.map(toRow), { onConflict: "id" });
    if (error) throw error;
    await db.transaction("rw", db.shifts, db.expenses, async () => {
      for (const r of chunk) {
        const current = await table.get(r.id as number);
        // changed again while the request was running: stays dirty for the next round
        if (!current || current.updatedAt !== r.updatedAt) continue;
        if (current.deleted) await table.delete(r.id as number);
        else await table.update(r.id as number, { dirty: 0 });
      }
    });
  }
}

async function applyRemote(name: TableName, remote: Row[]) {
  const { table, fromRow } = CONFIG[name];
  await db.transaction("rw", db.shifts, db.expenses, async () => {
    for (const r of remote) {
      const local = await table.where("uuid").equals(r.id).first();
      if (local?.dirty === 1) continue; // an unpushed local change wins and will be pushed
      if (r.deleted) {
        if (local) await table.delete(local.id as number);
        continue;
      }
      const obj = { ...fromRow(r), uuid: r.id, dirty: 0, deleted: 0, updatedAt: Date.now() };
      if (local) await table.update(local.id as number, obj);
      else await table.add(obj);
    }
  });
}

async function pull(name: TableName, after: string | null) {
  if (!supabase) return after;
  let cursor = after;
  for (;;) {
    let query = supabase.from(name).select("*").order("updated_at", { ascending: true }).limit(PAGE);
    if (cursor) query = query.gt("updated_at", cursor);
    const { data, error } = await query;
    if (error) throw error;
    if (!data || data.length === 0) break;
    await applyRemote(name, data as Row[]);
    cursor = String(data[data.length - 1].updated_at);
    if (data.length < PAGE) break;
  }
  return cursor;
}

type Cursor = { uid: string; shifts: string | null; expenses: string | null };

let running = false;
let again = false;

export async function runSync(opts: { full?: boolean } = {}) {
  if (!supabase) return;
  if (running) {
    again = true;
    return;
  }
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    setStatus({ email: null, pending: await pendingCount(), ready: true });
    return;
  }
  if (!navigator.onLine) {
    setStatus({ email: session.user.email ?? null, pending: await pendingCount() });
    return;
  }

  running = true;
  setStatus({ syncing: true, error: null, email: session.user.email ?? null });
  try {
    const row = await db.meta.get(CURSOR_KEY);
    const saved = row?.value as Cursor | undefined;
    const cursor: Cursor =
      saved && saved.uid === session.user.id && !opts.full
        ? saved
        : { uid: session.user.id, shifts: null, expenses: null };

    // push first, so local changes reach the cloud before anything is pulled over them
    for (const n of NAMES) await push(n);
    for (const n of NAMES) cursor[n] = await pull(n, cursor[n]);

    await db.meta.put({ key: CURSOR_KEY, value: cursor });
    window.dispatchEvent(new Event(SYNC_EVENT));
    setStatus({ lastSync: Date.now() });
  } catch (e) {
    setStatus({ error: message(e) });
  } finally {
    running = false;
    setStatus({ syncing: false, pending: await pendingCount(), ready: true });
    if (again) {
      again = false;
      void runSync();
    }
  }
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
  setStatus({ email: null, lastSync: null, error: null });
}
