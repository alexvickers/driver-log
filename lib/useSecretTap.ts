import { useRef } from "react";

const TAPS = 5;
const MAX_GAP_MS = 1000;

/**
 * Returns a handler that runs `onUnlock` after five quick taps in a row.
 * Attach it to onPointerDown, not onClick: iOS Safari can treat fast taps as
 * double-taps and skip their click events, so some taps would never be counted.
 */
export function useSecretTap(onUnlock: () => void) {
  const count = useRef(0);
  const last = useRef(0);

  return () => {
    const now = Date.now();
    count.current = now - last.current <= MAX_GAP_MS ? count.current + 1 : 1;
    last.current = now;
    if (count.current < TAPS) return;
    count.current = 0;
    onUnlock();
  };
}
