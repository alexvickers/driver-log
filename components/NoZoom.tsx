"use client";

import { useEffect } from "react";

/**
 * iOS Safari ignores user-scalable=no, so pinch gestures are blocked here.
 * (gesturestart is a WebKit-only event; other browsers rely on the viewport
 * settings and touch-action.)
 */
export default function NoZoom() {
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();
    const events = ["gesturestart", "gesturechange", "gestureend"];
    events.forEach((name) => document.addEventListener(name, block, { passive: false }));
    return () => events.forEach((name) => document.removeEventListener(name, block));
  }, []);

  return null;
}
