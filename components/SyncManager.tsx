"use client";

import { useEffect } from "react";
import { DATA_EVENT } from "../lib/events";
import { supabase } from "../lib/supabase";
import { pendingCount, runSync, setStatus } from "../lib/sync";

/** Keeps the local database and the cloud in step while the app is open. */
export default function SyncManager() {
  useEffect(() => {
    if (!supabase) {
      setStatus({ configured: false, ready: true });
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const kick = (ms = 1500) => {
      clearTimeout(timer);
      timer = setTimeout(() => void runSync(), ms);
    };

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus({ email: session?.user.email ?? null, ready: true });
      if (session) kick(100);
    });

    const onData = () => {
      void pendingCount().then((pending) => setStatus({ pending }));
      kick();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") kick(300);
    };
    const onOnline = () => kick(300);

    window.addEventListener(DATA_EVENT, onData);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearTimeout(timer);
      data.subscription.unsubscribe();
      window.removeEventListener(DATA_EVENT, onData);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
