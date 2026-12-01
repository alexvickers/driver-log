"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActiveShift, useNow } from "../lib/active";
import { hms } from "../lib/format";

export default function ActiveBanner() {
  const { active } = useActiveShift();
  const now = useNow(1000, !!active);
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");

  if (!active || path === "/shifts") return null;

  return (
    <Link href="/shifts" className="banner">
      <span>Shift in progress · {hms(now - active.startedAt)}</span>
      <span>End shift →</span>
    </Link>
  );
}
