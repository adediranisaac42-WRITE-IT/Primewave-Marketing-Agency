"use client";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import type { SiteAuditResult } from "@/lib/audit/site";

export function MiniAudit() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SiteAuditResult | null>(null);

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

  const total = result?.groups.reduce((n, g) => n + g.checks.length, 0) ?? 0;
  const passed = result?.groups.reduce((n, g) => n + g.checks.filter((c) => c.pass).length, 0) ?? 0;

  return (
    <div className="rounded-3xl border border-slate-line bg-white p-8">
      <h2 className="text-2xl font-bold text-navy">Run a free quick audit</h2>
      <p className="mt-2 text-slate-muted">Enter your website address. We&apos;ll check your home page, header, collections, product pages, cart and checkout, and policy pages, then list what&apos;s missing. It&apos;s an automated check and doesn&apos;t replace a full audit.</p>
      <form onSubmit={run} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="mini-audit-url">Website address</label>
        <input id="mini-audit-url" type="text" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourstore.com"
          className="flex-1 rounded-full border border-slate-line px-5 py-3 text-navy outline-none focus:border-royal" />
        <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-royal px-6 py-3 font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? "Checking your site…" : "Run quick audit"}
        </button>
      </form>
      {busy && <p className="mt-4 text-sm text-slate-muted">This can take up to 30 seconds while we check each page.</p>}
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

      {result && (
        <div className="mt-8 space-y-8">
          <div className="rounded-2xl bg-mist p-6">
            <p className="font-semibold text-navy">{passed} of {total} checks passed for {result.url}</p>
            <p className="mt-1 text-sm text-slate-muted">We checked {result.pagesChecked.length} pages.</p>
          </div>

          {result.missing.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-navy">What&apos;s missing</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-muted">
                {result.missing.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
          )}

          {result.groups.map((g) => (
            <div key={g.name}>
              <h3 className="text-lg font-bold text-navy">{g.name}</h3>
              <ul className="mt-3 space-y-3">
                {g.checks.map((c) => (
                  <li key={c.label} className="flex gap-3">
                    {c.pass ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
                    <div><p className="font-semibold text-navy">{c.label}</p><p className="text-sm text-slate-muted">{c.detail}</p></div>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="text-sm text-slate-muted">Want the full written report with priorities and fixes? Send an enquiry using the form on this page.</p>
          <p className="text-xs text-slate-muted">Checked {new Date(result.checkedAt).toLocaleString()}.</p>
        </div>
      )}
    </div>
  );
}
