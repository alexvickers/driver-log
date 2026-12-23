import { useRef } from "react";

const TAPS = 5;
const MAX_GAP_MS = 600;

/** Returns a click handler that runs `onUnlock` after five quick taps in a row. */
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
