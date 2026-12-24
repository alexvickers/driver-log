import { useCallback, useEffect, useState } from "react";
import db from "./db";
import type { ActiveShift, Extra } from "./types";

const KEY = "activeShift";
const EVENT = "driverlog:active";

export async function startShift(odoStart: number) {
  const value: ActiveShift = { startedAt: Date.now(), odoStart };
  await db.meta.put({ key: KEY, value });
  window.dispatchEvent(new Event(EVENT));
}

/** Reads and writes in one transaction, so quick repeated taps are all counted. */
async function updateActiveShift(change: (s: ActiveShift) => Partial<ActiveShift>) {
  await db.transaction("rw", db.meta, async () => {
    const row = await db.meta.get(KEY);
    if (!row) return;
    const value = row.value as ActiveShift;
    await db.meta.put({ key: KEY, value: { ...value, ...change(value) } });
  });
  window.dispatchEvent(new Event(EVENT));
}

export const bumpExtra = (key: Extra, by: 1 | -1) =>
  updateActiveShift((s) => ({ [key]: Math.max(0, (s[key] ?? 0) + by) }));

export const setExtrasOpen = (extrasOpen: boolean) => updateActiveShift(() => ({ extrasOpen }));

export async function clearActiveShift() {
  await db.meta.delete(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useActiveShift() {
  const [active, setActive] = useState<ActiveShift | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const row = await db.meta.get(KEY);
    setActive((row?.value as ActiveShift | undefined) ?? null);
    setReady(true);
  }, []);

  useEffect(() => {
    void load();
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, [load]);

  return { active, ready };
}

/** Re-renders every `ms` milliseconds while enabled and returns the current time. */
export function useNow(ms = 1000, enabled = true) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms, enabled]);

  return now;
}
