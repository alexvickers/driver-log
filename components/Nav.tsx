"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../lib/i18n";
import { Car, DatabaseBackup, LayoutDashboard, Receipt } from "lucide-react";

const items = [
  { href: "/", key: "dashboard", Icon: LayoutDashboard },
  { href: "/shifts", key: "shifts", Icon: Car },
  { href: "/expenses", key: "expenses", Icon: Receipt },
  { href: "/settings", key: "settings", Icon: DatabaseBackup },
] as const;

export default function Nav() {
  const { t } = useI18n();
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  return (
    <nav className="nav" aria-label={t.nav.main}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>
          <i.Icon size={22} aria-hidden />
          {t.nav[i.key]}
        </Link>
      ))}
    </nav>
  );
}
