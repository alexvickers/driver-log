import Dexie, { type EntityTable } from "dexie";
import type { Expense, Meta, Shift } from "./types";

const db = new Dexie("driverlog") as Dexie & {
  shifts: EntityTable<Shift, "id">;
  expenses: EntityTable<Expense, "id">;
  meta: EntityTable<Meta, "key">;
};

db.version(1).stores({
  shifts: "++id, date",
  expenses: "++id, date",
});

// v2: adds the meta table. Existing shifts and expenses are untouched.
db.version(2).stores({
  meta: "key",
});

export default db;
