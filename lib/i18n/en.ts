import type { Category } from "../types";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const en = {
  nav: { dashboard: "Dashboard", shifts: "Shifts", expenses: "Expenses", settings: "Settings", main: "Main" },

  weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],

  categories: {
    fuel: "Fuel",
    food: "Meals",
    caffeine: "Coffee & energy drinks",
    maintenance: "Maintenance",
    wash: "Car wash",
    tolls: "Tolls",
    other: "Other",
  } satisfies Record<Category, string>,

  common: {
    zeroMoney: "0.00",
    date: "Date",
    delete: "Delete",
    cancel: "Cancel",
    history: "History",
    saving: "Saving…",
  },

  banner: {
    shiftInProgress: (time: string) => `Shift in progress · ${time}`,
    endShift: "End shift →",
    backUp: "Back up →",
    neverBackedUp: (n: number) =>
      n === 1
        ? "Your entry isn't backed up. It exists only on this phone."
        : `None of your ${n} entries are backed up. They exist only on this phone.`,
    notInLastBackup: "You have entries that aren't in your last backup.",
  },

  dashboard: {
    title: "Driver Log",
    periods: { week: "This week", month: "This month", all: "All time" },
    netProfit: "Net profit",
    gross: "Gross",
    expenses: "Expenses",
    distance: "Distance",
    timeDriving: "Time driving",
    grossPerKm: "Gross per km",
    netPerHour: "Net per hour",
    costPerKm: "Cost per km",
    shifts: "Shifts",
    caffeine: "Coffee & energy drinks",
    caffeinePerShift: "Coffee per shift",
    meals: "Meals",
    mealsPerShift: "Meals per shift",
    fuel: "Fuel",
    fuelEconomy: "Fuel economy",
    fuelCostOfWork: "Est. fuel cost of work",
    workShare: "Work share of km",
    personalKm: "Personal km",
    fuelBasis: (n: number, allTime: boolean) =>
      `Based on ${n} full-tank ${plural(n, "interval", "intervals")}${
        allTime ? " (all time, since none closed in this period)" : ""
      }. Personal km is driving outside your logged shifts.`,
    fuelEmpty:
      "Add fuel expenses with the odometer reading and tick “Filled to full” on at least two of them to see fuel economy and the work vs. personal split.",
    chartTitle: (byMonth: boolean) => `Gross and expenses by ${byMonth ? "month" : "day"}`,
  },

  chart: {
    empty: "No data in this period yet. Add a shift or an expense.",
    gross: "Gross",
    expenses: "Expenses",
    net: "Net",
  },

  shifts: {
    title: "Shifts",
    odometerNow: "Odometer now (km)",
    lastEndedAt: (odo: string) => `Last shift ended at ${odo}`,
    odoExample: "e.g. 45230",
    startShift: "Start shift",
    inProgress: "Shift in progress",
    startedAt: (time: string, odo: string) => `Started at ${time} · odometer ${odo} km`,
    gross: "Gross earnings (R$)",
    tips: "Tips for this shift (R$)",
    addTip: "Add tip",
    editTip: "Edit tip",
    saveTip: "Save tip",
    endShift: "End shift",
    discardShift: "Discard shift",
    addManually: "Add a past shift manually",
    startTime: "Start time",
    endTime: "End time",
    odoStart: "Odometer at start (km)",
    odoEnd: "Odometer at end (km)",
    saveShift: "Save shift",
    empty: "No shifts yet. Start your first one above.",
    inclTips: (amount: string) => `incl. ${amount} tips`,
    // messages
    enterOdoToStart: "Enter the current odometer reading to start.",
    enterOdo: "Enter the current odometer reading.",
    enterGross: "Enter your gross earnings (0 if none).",
    endBelowStartWithOdo: (odo: string) =>
      `End odometer must be equal to or higher than the start odometer (${odo} km).`,
    endBelowStart: "End odometer must be equal to or higher than the start odometer.",
    tooLong: "This shift has been open for more than 24 hours. Discard it and add it manually instead.",
    saved: "Shift saved.",
    saveFailed: (reason: string) => `Couldn't save the shift: ${reason}`,
    enterTip: "Enter the tip amount.",
    enterTipOrZero: "Enter the tip amount (0 to remove it).",
    tipFailed: (reason: string) => `Couldn't save the tip: ${reason}`,
    confirmDiscard: "Discard this shift without saving it?",
    confirmDelete: "Delete this shift?",
    missing: {
      date: "Enter the date.",
      gross: "Enter gross earnings.",
      start: "Enter the start time.",
      end: "Enter the end time.",
      o1: "Enter the start odometer.",
      o2: "Enter the end odometer.",
    },
  },

  extras: {
    title: "Fuel for the driver",
    noShift: "Start a shift to count caffeine and cigarettes.",
    caffeine: "Caffeine",
    cigarettes: "Cigarettes",
    addOne: (what: string) => `Add one: ${what}`,
    removeOne: (what: string) => `Remove one: ${what}`,
  },

  expenses: {
    title: "Expenses",
    amount: "Amount (R$)",
    category: "Category",
    liters: "Liters",
    odometer: "Odometer (km)",
    filledToFull: "Filled to full",
    save: "Save expense",
    fuelHint:
      "Liters, odometer, and “Filled to full” are needed for fuel economy. Untick the box when you didn’t fill the tank.",
    empty: "No expenses yet. Log fuel, meals or maintenance above.",
    fullTank: "full tank",
    reimbursed: "reimbursed, not counted",
    confirmDelete: "Delete this expense?",
  },

  settings: { title: "Settings" },

  backup: {
    title: "Backup and sync",
    onlyOnPhone: "Your data exists only on this phone.",
    onlyOnPhoneDetail:
      "Deleting the app icon from the home screen, clearing Safari data, or losing the phone erases it for good. Back up before any of those, and save the file outside the phone (iCloud Drive works well).",
    lastBackup: (when: string, n: number) =>
      `Last backup: ${when}. ${n} new ${plural(n, "entry", "entries")} since.`,
    noBackup: (n: number) => `No backup yet. ${n} ${plural(n, "entry is", "entries are")} not backed up.`,
    save: "Save backup",
    exportCsv: "Export CSV",
    restore: "Restore backup",
    cancelled: "Backup cancelled. Nothing was saved.",
    shared: "Backup saved. Keep it somewhere outside this phone, like iCloud Drive.",
    downloaded: "Backup downloaded to your device.",
    csvDone: "CSV downloaded. It's for spreadsheets and can't be restored into the app.",
    confirmRestore: "Replace all current data with this backup?",
    restored: (s: number, e: number) =>
      `Restored ${s} ${plural(s, "shift", "shifts")} and ${e} ${plural(e, "expense", "expenses")}.`,
    invalid: "That file is not a valid backup. Choose a JSON file saved from Driver Log.",
    shareTitle: "Driver Log backup",
  },

  sync: {
    title: "Cloud sync",
    notConfigured: "Not configured. Add the Supabase variables and redeploy to turn it on.",
    pitch: "Sign in to keep your data safe in the cloud and on every device. Until then it exists only on this phone.",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    signingIn: "Signing in…",
    signInFailed: "Could not sign in.",
    signedInAs: (email: string) => `Signed in as ${email}.`,
    syncing: "Syncing…",
    lastFailed: "Last sync failed.",
    pending: (n: number) => `${n} ${plural(n, "change", "changes")} waiting to upload.`,
    allSaved: (time: string) => `All changes saved to the cloud (${time}).`,
    checking: "Checking…",
    syncNow: "Sync now",
    signOut: "Sign out",
  },

  language: {
    title: "Language",
    auto: "Automatic",
    autoHint: "Automatic follows your phone's language: Portuguese if it's set to Portuguese, English otherwise.",
  },
};

export type Dict = typeof en;
export default en;
