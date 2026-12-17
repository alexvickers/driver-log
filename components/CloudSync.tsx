"use client";

import { useState, type FormEvent } from "react";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from "lucide-react";
import { runSync, signIn, signOut, useSyncStatus } from "../lib/sync";

export default function CloudSync() {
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
      setErr(x instanceof Error ? x.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  if (!s.configured) {
    return (
      <div className="card" style={{ marginBottom: 10 }}>
        <strong className="ttl">
          <CloudOff size={18} aria-hidden />
          Cloud sync
        </strong>
        <p className="msg">Not configured. Add the Supabase variables and redeploy to turn it on.</p>
      </div>
    );
  }

  if (!s.ready) return null;

  if (!s.email) {
    return (
      <div className="card" style={{ marginBottom: 10 }}>
        <strong className="ttl">
          <CloudOff size={18} aria-hidden />
          Cloud sync
        </strong>
        <p className="msg" style={{ marginTop: 4 }}>
          Sign in to keep your data safe in the cloud and on every device. Until then it exists only on this phone.
        </p>
        <form onSubmit={submit}>
          <label className="full">
            Email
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
            Password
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
            {busy ? "Signing in…" : "Sign in"}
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
        Cloud sync
      </strong>
      <p className="msg" style={{ marginTop: 4 }}>
        Signed in as {s.email}.{" "}
        {s.syncing
          ? "Syncing…"
          : s.error
            ? "Last sync failed."
            : s.pending > 0
              ? `${s.pending} ${s.pending === 1 ? "change" : "changes"} waiting to upload.`
              : s.lastSync
                ? `All changes saved to the cloud (${new Date(s.lastSync).toLocaleTimeString("en-GB", { timeStyle: "short" })}).`
                : "Checking…"}
      </p>
      {s.error && (
        <div className="msg" role="alert">
          {s.error}
        </div>
      )}
      <div className="grid">
        <button className="btn alt" onClick={() => void runSync()} disabled={s.syncing}>
          <RefreshCw size={18} aria-hidden className={s.syncing ? "spin" : undefined} />
          Sync now
        </button>
        <button className="btn alt" onClick={() => void signOut()}>
          <LogOut size={18} aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );
}
