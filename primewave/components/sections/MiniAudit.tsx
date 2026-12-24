"use client";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import type { AuditCheck, MiniAuditResult } from "@/lib/audit/check";
import { createClient } from "@/lib/supabase/client";

export function MiniAudit() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<(Omit<MiniAuditResult, "checks"> & { checks: AuditCheck[]; signedIn: boolean; locked: number }) | null>(null);

  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/audit` },
    });
  }

  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/mini-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok || "error" in json) throw new Error(json.error ?? "Something went wrong.");
      setResult(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const passed = result?.checks.filter((c) => c.pass).length ?? 0;

  return (
    <div className="rounded-3xl border border-slate-line bg-white p-8">
      <h2 className="text-2xl font-bold text-navy">Run a free mini audit</h2>
      <p className="mt-2 text-slate-muted">Enter your website address. We&apos;ll run a quick automated check of the public page. It doesn&apos;t replace a full audit.</p>
      <form onSubmit={run} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="mini-audit-url">Website address</label>
        <input id="mini-audit-url" type="text" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourstore.com"
          className="flex-1 rounded-full border border-slate-line px-5 py-3 text-navy outline-none focus:border-royal" />
        <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? "Checking…" : "Run mini audit"}
        </button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {result && (
        <div className="mt-8">
          <p className="font-semibold text-navy">
            {result.locked > 0 && !result.signedIn
              ? `Preview: ${passed} of ${result.checks.length} checks passed for ${result.url}`
              : `${passed} of ${result.checks.length} checks passed for ${result.url}`}
          </p>
          <ul className="mt-4 space-y-3">
            {result.checks.map((c) => (
              <li key={c.label} className="flex gap-3">
                {c.pass ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
                <div><p className="font-semibold text-navy">{c.label}</p><p className="text-sm text-slate-muted">{c.detail}</p></div>
              </li>
            ))}
          </ul>
          {result.locked > 0 && !result.signedIn && (
            <div className="mt-6 rounded-2xl bg-mist p-6">
              <p className="font-semibold text-navy">{result.locked} more checks are in your full report.</p>
              <p className="mt-1 text-sm text-slate-muted">Sign in with your Gmail account to see all results and your full report.</p>
              <button type="button" onClick={signIn} className="mt-4 rounded-full bg-royal px-6 py-3 font-semibold text-white">Sign in with Google</button>
            </div>
          )}
          {result.signedIn && (
            <p className="mt-6 text-sm text-slate-muted">Want the full written report with priorities and fixes? Send an enquiry using the form on this page.</p>
          )}
          <p className="mt-2 text-xs text-slate-muted">Checked {new Date(result.checkedAt).toLocaleString()}.</p>
        </div>
      )}
    </div>
  );
}
