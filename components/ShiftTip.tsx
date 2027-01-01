"use client";

import { useId, useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { updateShift } from "../lib/data";
import { parseNum } from "../lib/format";
import { useI18n } from "../lib/i18n";
import type { Shift } from "../lib/types";

type Props = { shift: Shift; onSaved: () => Promise<void>; onClose: () => void };

/** Sets the tips of a saved shift. Tips are rare, so they aren't asked for when a shift ends. */
export default function ShiftTip({ shift, onSaved, onClose }: Props) {
  const { t, locale } = useI18n();
  const ts = t.shifts;
  const [value, setValue] = useState(() => {
    if (!shift.tips) return "";
    return locale.startsWith("pt") ? String(shift.tips).replace(".", ",") : String(shift.tips);
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const msgId = useId();

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy || shift.id == null) return;
    const tips = parseNum(value);
    // 0 is only useful to clear a tip that was saved by mistake
    if (!value.trim() || tips < 0 || (tips === 0 && !shift.tips)) {
      setMsg(shift.tips ? ts.enterTipOrZero : ts.enterTip);
      return;
    }
    setBusy(true);
    setMsg(t.common.saving);
    try {
      await updateShift(shift.id, { tips });
      await onSaved();
      onClose();
    } catch (err) {
      setMsg(ts.tipFailed(err instanceof Error ? err.message : String(err)));
      setBusy(false);
    }
  }

  return (
    <form className="tipform" onSubmit={save} noValidate>
      <label className="full">
        {ts.tips}
        <input
          inputMode="decimal"
          placeholder={t.common.zeroMoney}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby={msg ? msgId : undefined}
          autoFocus
        />
      </label>
      <button className="btn" type="submit" disabled={busy}>
        <Save size={18} aria-hidden />
        {ts.saveTip}
      </button>
      <button className="btn alt" type="button" onClick={onClose} disabled={busy}>
        <X size={18} aria-hidden />
        {t.common.cancel}
      </button>
      {msg && (
        <div className="msg full" id={msgId} role="status">
          {msg}
        </div>
      )}
    </form>
  );
}
