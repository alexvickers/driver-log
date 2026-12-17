"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { BACKUP_EVENT, countEntries, getBackupInfo } from "../lib/backup";
import { DATA_EVENT } from "../lib/events";
import { useSyncStatus } from "../lib/sync";

const DAY_MS = 24 * 60 * 60 * 1000;

export default function BackupReminder() {
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const sync = useSyncStatus();
  const [state, setState] = useState({ show: false, total: 0, never: true });

  const check = useCallback(async () => {
    const [total, info] = await Promise.all([countEntries(), getBackupInfo()]);
    const since = total - (info?.count ?? 0);
    const days = info ? (Date.now() - info.at) / DAY_MS : Infinity;
    // Remind when nothing was ever backed up, after 5 new entries,
    // or when anything new is a week old.
    const show = total > 0 && (!info || since >= 5 || (since >= 1 && days >= 7));
    setState({ show, total, never: !info });
  }, []);

  useEffect(() => {
    void check();
    window.addEventListener(DATA_EVENT, check);
    window.addEventListener(BACKUP_EVENT, check);
    window.addEventListener("focus", check);
    return () => {
      window.removeEventListener(DATA_EVENT, check);
      window.removeEventListener(BACKUP_EVENT, check);
      window.removeEventListener("focus", check);
    };
  }, [check, path]);

  // Signed in and fully synced: the cloud copy is the backup.
  if (sync.email && sync.pending === 0 && !sync.error) return null;
  if (!state.show || path === "/backup") return null;

  return (
    <Link href="/backup" className="banner warn">
      <TriangleAlert size={18} aria-hidden className="neg" />
      <span>
        {state.never
          ? `None of your ${state.total} entries are backed up. They exist only on this phone.`
          : "You have entries that aren't in your last backup."}
      </span>
      <span className="go">
        Back up <ChevronRight size={16} aria-hidden />
      </span>
    </Link>
  );
}
