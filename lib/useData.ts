import { useCallback, useEffect, useState } from "react";
import db from "./db";
import { DATA_EVENT, SYNC_EVENT } from "./events";
import type { Expense, Shift } from "./types";

export { DATA_EVENT };

export function useData() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const [s, e] = await Promise.all([db.shifts.toArray(), db.expenses.toArray()]);
    setShifts(s.filter((x) => !x.deleted));
    setExpenses(e.filter((x) => !x.deleted));
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh();
    // reload after local changes and after a sync brought in remote ones
    window.addEventListener(DATA_EVENT, refresh);
    window.addEventListener(SYNC_EVENT, refresh);
    return () => {
      window.removeEventListener(DATA_EVENT, refresh);
      window.removeEventListener(SYNC_EVENT, refresh);
    };
  }, [refresh]);

  return { shifts, expenses, ready, refresh };
}
