const pad = (n: number) => String(n).padStart(2, "0");

// Set by the language provider. Amounts are always in reais; only the
// separators change (R$ 1.234,56 in Portuguese, R$1,234.56 in English).
let locale = "en-GB";
let brl = new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" });
const nfCache = new Map<number, Intl.NumberFormat>();

export function setFormatLocale(next: string) {
  if (next === locale) return;
  locale = next;
  brl = new Intl.NumberFormat(locale, { style: "currency", currency: "BRL" });
  nfCache.clear();
}

export const money = (n: number) => brl.format(n || 0);
export const nf = (n: number, d = 1) => {
  let f = nfCache.get(d);
  if (!f) {
    f = new Intl.NumberFormat(locale, { maximumFractionDigits: d });
    nfCache.set(d, f);
  }
  return f.format(n || 0);
};
export const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const brDate = (s: string) => s.split("-").reverse().join("/");
export const hm = (h: number) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}h${pad(m % 60)}`;
};
export const parseNum = (v: string) => {
  const n = parseFloat(v.replace(",", "."));
  return Number.isNaN(n) ? 0 : n;
};

/** "HH:MM" in local time. */
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Elapsed milliseconds as "HH:MM:SS". */
export const hms = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};
