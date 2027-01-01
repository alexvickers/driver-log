"use client";

import { Cigarette, Coffee, Minus, Plus } from "lucide-react";
import { bumpExtra } from "../lib/active";
import { useI18n } from "../lib/i18n";
import type { ActiveShift, Extra, Shift } from "../lib/types";

const EXTRAS = [
  { key: "caffeine", Icon: Coffee },
  { key: "cigarettes", Icon: Cigarette },
] as const satisfies readonly { key: Extra; Icon: typeof Coffee }[];

/** Hidden counter for the open shift, or a hint when there is none. Revealed by tapping the page title five times. */
export default function ShiftExtras({ active }: { active: ActiveShift | null }) {
  const { t } = useI18n();
  const tx = t.extras;

  return (
    <section className="card extras" aria-label={tx.title}>
      <div className="ttl">{tx.title}</div>
      {!active && <div className="msg">{tx.noShift}</div>}
      {active && EXTRAS.map(({ key, Icon }) => {
        const count = active[key] ?? 0;
        return (
          <div className="extra" key={key}>
            <span className="rico" aria-hidden>
              <Icon size={18} />
            </span>
            <span className="grow">{tx[key]}</span>
            <button
              className="btn alt"
              type="button"
              aria-label={tx.removeOne(tx[key])}
              disabled={count === 0}
              onClick={() => void bumpExtra(key, -1)}
            >
              <Minus size={18} aria-hidden />
            </button>
            <span className="n" role="status">
              {count}
            </span>
            <button
              className="btn"
              type="button"
              aria-label={tx.addOne(tx[key])}
              onClick={() => void bumpExtra(key, 1)}
            >
              <Plus size={18} aria-hidden />
            </button>
          </div>
        );
      })}
    </section>
  );
}

/** The counts of a saved shift, for the history list. */
export function ExtrasSummary({ shift }: { shift: Shift }) {
  const { t } = useI18n();
  const parts = EXTRAS.filter(({ key }) => shift[key]).map(({ key }) => `${t.extras[key]}: ${shift[key]}`);
  if (parts.length === 0) return null;
  return <small>{parts.join(" · ")}</small>;
}
