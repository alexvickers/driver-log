export type Category =
  | "fuel"
  | "food"
  | "caffeine"
  | "maintenance"
  | "wash"
  | "tolls"
  | "other";

export const CATEGORIES: Record<Category, string> = {
  fuel: "Fuel",
  food: "Meals",
  caffeine: "Coffee & energy drinks",
  maintenance: "Maintenance",
  wash: "Car wash",
  tolls: "Tolls",
  other: "Other",
};

/**
 * Categories the platform pays back, so they are not a cost. They can't be
 * picked for new expenses and never count toward totals, but entries already
 * saved (or restored from an older backup) keep their category.
 */
const REIMBURSED: readonly Category[] = ["tolls"];

export const isReimbursed = (cat: Category) => REIMBURSED.includes(cat);

/** The categories offered when adding an expense. */
export const SELECTABLE_CATEGORIES = (Object.keys(CATEGORIES) as Category[]).filter((c) => !isReimbursed(c));

export type Shift = {
  id?: number;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  end: string; // HH:MM
  odoStart: number;
  odoEnd: number;
  gross: number;
  tips: number;
  // Hidden counter. Stays on the device and in backup files, not sent to the cloud.
  caffeine?: number;
  cigarettes?: number;
  // Sync bookkeeping, filled in by lib/data.ts and lib/sync.ts
  uuid?: string; // id used in the cloud
  dirty?: number; // 1 = changed locally and not pushed yet
  deleted?: number; // 1 = soft-deleted, waiting to be pushed
  updatedAt?: number; // epoch ms of the last local change
};

export type Expense = {
  id?: number;
  date: string; // YYYY-MM-DD
  cat: Category;
  amount: number;
  liters: number;
  odometer?: number; // fuel entries: odometer at the pump
  fullTank?: boolean; // fuel entries: tank was filled to full
  // Sync bookkeeping, filled in by lib/data.ts and lib/sync.ts
  uuid?: string; // id used in the cloud
  dirty?: number; // 1 = changed locally and not pushed yet
  deleted?: number; // 1 = soft-deleted, waiting to be pushed
  updatedAt?: number; // epoch ms of the last local change
};

/** A shift that has been started but not ended yet. Stored in the meta table. */
export type ActiveShift = {
  startedAt: number; // epoch ms, taken from the device clock
  odoStart: number;
  // Hidden counter
  caffeine?: number;
  cigarettes?: number;
  extrasOpen?: boolean; // revealed for this shift
};

export type Extra = "caffeine" | "cigarettes";

/** Generic key-value row for app state (active shift, later settings). */
export type Meta = {
  key: string;
  value: unknown;
};
