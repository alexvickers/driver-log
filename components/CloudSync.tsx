"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "../lib/i18n";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from "lucide-react";
import { runSync, signIn, signOut, useSyncStatus } from "../lib/sync";

export default function CloudSync() {
  const { t, locale } = useI18n();
  const ts = t.sync;
  const s = useSyncStatus();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await signIn(email.trim(), password);
      setPassword("");
    } catch (x) {
      setErr(x instanceof Error ? x.message : ts.signInFailed);
    } finally {
      setBusy(false);
    }
  }

  if (!s.configured) {
    return (
      <div className="card" style={{ marginBottom: 10 }}>
        <strong className="ttl">
          <CloudOff size={18} aria-hidden />
          {ts.title}
        </strong>
        <p className="msg">{ts.notConfigured}</p>
      </div>
    );
  }

  if (!s.ready) return null;

  if (!s.email) {
    return (
      <div className="card" style={{ marginBottom: 10 }}>
        <strong className="ttl">
          <CloudOff size={18} aria-hidden />
          {ts.title}
        </strong>
        <p className="msg" style={{ marginTop: 4 }}>
          {ts.pitch}
        </p>
        <form onSubmit={submit}>
          <label className="full">
            {ts.email}
            <input
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="full">
            {ts.password}
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button className="btn full" type="submit" disabled={busy}>
            <LogIn size={18} aria-hidden />
            {busy ? ts.signingIn : ts.signIn}
          </button>
        </form>
        {err && (
          <div className="msg" role="alert">
            {err}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <strong className="ttl">
        <Cloud size={18} aria-hidden />
        {ts.title}
      </strong>
      <p className="msg" style={{ marginTop: 4 }}>
        {ts.signedInAs(s.email)}{" "}
        {s.syncing
          ? ts.syncing
          : s.error
            ? ts.lastFailed
            : s.pending > 0
              ? ts.pending(s.pending)
              : s.lastSync
                ? ts.allSaved(new Date(s.lastSync).toLocaleTimeString(locale, { timeStyle: "short" }))
                : ts.checking}
      </p>
      {s.error && (
        <div className="msg" role="alert">
          {s.error}
        </div>
      )}
      <div className="grid">
        <button className="btn alt" onClick={() => void runSync()} disabled={s.syncing}>
          <RefreshCw size={18} aria-hidden className={s.syncing ? "spin" : undefined} />
          {ts.syncNow}
        </button>
        <button className="btn alt" onClick={() => void signOut()}>
          <LogOut size={18} aria-hidden />
          {ts.signOut}
        </button>
      </div>
    </div>
  );
}
