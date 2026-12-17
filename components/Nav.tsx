"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../lib/i18n";

const items = [
  { href: "/", key: "dashboard" },
  { href: "/shifts", key: "shifts" },
  { href: "/expenses", key: "expenses" },
  { href: "/settings", key: "settings" },
] as const;

export default function Nav() {
  const { t } = useI18n();
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  return (
    <nav className="nav" aria-label={t.nav.main}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>
          {t.nav[i.key]}
        </Link>
      ))}
    </nav>
  );
}
