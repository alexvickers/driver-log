import Dexie, { type EntityTable } from "dexie";
import { uuid } from "./uuid";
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

// v3: sync bookkeeping. Every existing row gets a cloud id and is marked as
// not yet pushed, so the first sync uploads everything already on the device.
db.version(3)
  .stores({
    shifts: "++id, date, uuid, dirty",
    expenses: "++id, date, uuid, dirty",
  })
  .upgrade(async (tx) => {
    for (const name of ["shifts", "expenses"]) {
      await tx
        .table(name)
        .toCollection()
        .modify((row: Record<string, unknown>) => {
          row.uuid = row.uuid ?? uuid();
          row.dirty = 1;
          row.deleted = 0;
          row.updatedAt = Date.now();
        });
    }
  });
