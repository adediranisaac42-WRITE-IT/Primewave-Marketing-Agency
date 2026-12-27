"use client";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useRef, useState } from "react";
import type { SiteAuditResult } from "@/lib/audit/site";
import type { SpeedResult } from "@/lib/audit/speed";

export function MiniAudit() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [saveNote, setSaveNote] = useState("");
  const startedAt = useRef(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SiteAuditResult | null>(null);
  const [speed, setSpeed] = useState<SpeedResult | null>(null);
  const [speedState, setSpeedState] = useState<"idle" | "loading" | "error">("idle");
  const [speedError, setSpeedError] = useState("");

  async function runSpeed(siteUrl: string) {
    setSpeedState("loading");
    try {
      const res = await fetch("/api/mini-audit/speed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: siteUrl }),
      });
      const json = await res.json();
      if (!res.ok || "error" in json) throw new Error(json.error ?? "The speed test couldn't run.");
      setSpeed(json);
      setSpeedState("idle");
    } catch (err) {
      setSpeedError(err instanceof Error ? err.message : "The speed test couldn't run.");
      setSpeedState("error");
    }
  }

  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(""); setResult(null); setSaveNote(""); setSpeed(null); setSpeedState("idle"); setSpeedError("");
    try {
      if (name.trim().length < 2) throw new Error("Please enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) throw new Error("Please enter a valid email address.");
      const res = await fetch("/api/mini-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok || "error" in json) throw new Error(json.error ?? "Something went wrong.");
      setResult(json);
      void runSpeed(json.url);

      // Save the visitor's details as a lead, with the audit summary, using the existing contact route.
      const summary = json.missing.length
        ? `Quick audit for ${json.url}. Missing or weak: ${json.missing.join("; ")}.`
        : `Quick audit for ${json.url}. All automated checks passed.`;
      const lead = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name.trim(),
          email: email.trim(),
          business_name: "",
          website_url: json.url,
          service: "Store & Website Audit",
          budget: "Prefer to discuss",
          message: summary,
          started_at: startedAt.current,
        }),
      });
      if (!lead.ok) setSaveNote("Your results are below. We couldn't save your details automatically, so please also send them through the enquiry form.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const total = result?.groups.reduce((n, g) => n + g.checks.length, 0) ?? 0;
  const passed = result?.groups.reduce((n, g) => n + g.checks.filter((c) => c.pass).length, 0) ?? 0;

  const pct = total ? Math.round((passed / total) * 100) : 0;
  const tone = pct >= 80 ? "text-green-600" : pct >= 50 ? "text-amber-500" : "text-red-600";

  return (
    <div className="rounded-[2rem] border border-slate-line bg-white p-6 shadow-card sm:p-10">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-royal">Free mini audit</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">Check your store for free</h2>
          <p className="mt-3 text-slate-muted">Enter your details and website address. The mini audit checks your home page, header, collections, product pages, cart and checkout, policy pages, search basics, page speed and security. It is an automated check.</p>
          <p className="mt-3 rounded-2xl bg-mist p-4 text-sm text-navy"><strong>This is the free mini audit.</strong> For the advanced full audit, we review every page by hand and give you a prioritised fix plan. <a href="/contact" className="font-semibold text-royal underline">Request the advanced audit</a>.</p>
          <form onSubmit={run} className="mt-8 grid gap-4">
            <label className="grid gap-1.5 text-sm font-semibold text-navy">Your name
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name"
                className="rounded-full border border-slate-line px-5 py-3 font-normal text-navy outline-none focus:border-royal" />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-navy">Email
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
                className="rounded-full border border-slate-line px-5 py-3 font-normal text-navy outline-none focus:border-royal" />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-navy">Website address
              <input id="mini-audit-url" type="text" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourstore.com"
                className="rounded-full border border-slate-line px-5 py-3 font-normal text-navy outline-none focus:border-royal" />
            </label>
            <button type="submit" disabled={busy} className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-royal px-6 py-3.5 font-semibold text-white disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? "Checking your site…" : "Run quick audit"}
            </button>
          </form>
          {busy && <p className="mt-4 text-sm text-slate-muted">This can take up to 30 seconds while we check each page.</p>}
          {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
          {saveNote && <p className="mt-4 text-sm text-slate-muted">{saveNote}</p>}
        </div>

        <div className="min-w-0">
          {!result && !busy && (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-3xl bg-mist p-8 text-center">
              <p className="font-display text-xl font-semibold text-navy">Your results will appear here.</p>
              <p className="mt-2 max-w-sm text-slate-muted">Fill in the form and we&apos;ll show your score, what&apos;s missing and each area of your site.</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div className="flex flex-col gap-6 rounded-3xl bg-navy p-8 text-white sm:flex-row sm:items-center">
                <div className="grid h-32 w-32 shrink-0 place-items-center rounded-full bg-white/10 ring-8 ring-white/10">
                  <p className={`font-display text-4xl font-bold ${tone === "text-green-600" ? "text-green-300" : tone === "text-amber-500" ? "text-amber-300" : "text-red-300"}`}>{pct}%</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold">{passed} of {total} checks passed</p>
                  <p className="mt-2 break-all text-white/70">{result.url}</p>
                  <p className="mt-1 text-sm text-white/60">We checked {result.pagesChecked.length} pages.</p>
                </div>
              </div>

              {result.missing.length > 0 && (
                <div className="rounded-3xl border border-red-100 bg-red-50/60 p-6">
                  <h3 className="text-lg font-bold text-navy">What&apos;s missing ({result.missing.length})</h3>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {result.missing.map((m) => (
                      <li key={m} className="flex gap-2 rounded-2xl bg-white p-3 text-sm text-navy shadow-sm">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />{m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid items-stretch gap-5 md:grid-cols-2">
                {result.groups.map((g) => {
                  const gp = g.checks.filter((c) => c.pass).length;
                  return (
                    <div key={g.name} className="flex h-full flex-col rounded-3xl border border-slate-line bg-white p-6">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-lg font-bold text-navy">{g.name}</h3>
                        <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-royal">{gp}/{g.checks.length}</span>
                      </div>
                      <ul className="mt-5 flex-1 space-y-4">
                        {g.checks.map((c) => (
                          <li key={c.label} className="flex gap-3">
                            {c.pass ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
                            <div><p className="font-semibold text-navy">{c.label}</p><p className="text-sm text-slate-muted">{c.detail}</p></div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-3xl border border-slate-line bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-lg font-bold text-navy">Real speed test (mobile)</h3>
                  {speed && <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-royal">{speed.checks.filter((c) => c.pass).length}/{speed.checks.length}</span>}
                </div>
                {speedState === "loading" && <p className="mt-4 flex items-center gap-2 text-sm text-slate-muted"><Loader2 className="h-4 w-4 animate-spin" /> Running Google&apos;s speed test. This can take up to 40 seconds.</p>}
                {speedState === "error" && <p role="alert" className="mt-4 text-sm text-red-700">{speedError}</p>}
                {speed && (
                  <ul className="mt-5 space-y-4">
                    {speed.checks.map((c) => (
                      <li key={c.label} className="flex gap-3">
                        {c.pass ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
                        <div><p className="font-semibold text-navy">{c.label}</p><p className="text-sm text-slate-muted">{c.detail}</p></div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-3xl bg-mist p-6">
                <p className="font-semibold text-navy">Want the advanced full audit?</p>
                <p className="mt-1 text-sm text-slate-muted">We review every page by hand, check the details automated tools miss, and send you a prioritised fix plan. Use the enquiry form below to request it. Checked {new Date(result.checkedAt).toLocaleString()}.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
