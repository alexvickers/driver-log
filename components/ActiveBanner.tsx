"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActiveShift, useNow } from "../lib/active";
import { hms } from "../lib/format";
import { useI18n } from "../lib/i18n";

export default function ActiveBanner() {
  const { t } = useI18n();
  const { active } = useActiveShift();
  const now = useNow(1000, !!active);
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");

  if (!active || path === "/shifts") return null;

  return (
    <Link href="/shifts" className="banner">
      <span>{t.banner.shiftInProgress(hms(now - active.startedAt))}</span>
      <span>{t.banner.endShift}</span>
    </Link>
  );
}
