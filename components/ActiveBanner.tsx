"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Timer } from "lucide-react";
import { useActiveShift, useNow } from "../lib/active";
import { hms } from "../lib/format";

export default function ActiveBanner() {
  const { active } = useActiveShift();
  const now = useNow(1000, !!active);
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");

  if (!active || path === "/shifts") return null;

  return (
    <Link href="/shifts" className="banner">
      <Timer size={18} aria-hidden />
      <span>Shift in progress · {hms(now - active.startedAt)}</span>
      <span className="go">
        End shift <ChevronRight size={16} aria-hidden />
      </span>
    </Link>
  );
}
