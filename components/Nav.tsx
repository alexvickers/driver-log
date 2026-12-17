"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, DatabaseBackup, LayoutDashboard, Receipt } from "lucide-react";

const items = [
  { href: "/", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/shifts", label: "Shifts", Icon: Car },
  { href: "/expenses", label: "Expenses", Icon: Receipt },
  { href: "/backup", label: "Backup", Icon: DatabaseBackup },
];

export default function Nav() {
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  return (
    <nav className="nav" aria-label="Main">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>
          <i.Icon size={22} aria-hidden />
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
