"use client";
import { Loader2 } from "lucide-react";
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
  const tone = pct >= 80 ? "text-green-300" : pct >= 50 ? "text-amber-300" : "text-red-300";
  const speedPassed = speed?.checks.filter((c) => c.pass).length ?? 0;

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
              <p className="mt-2 max-w-sm text-slate-muted">Fill in the form and we&apos;ll show a screenshot of your site, your score and what to fix first.</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div className="overflow-hidden rounded-3xl border border-slate-line bg-white">
                {speed?.screenshot ? (
                  <img src={speed.screenshot} alt={`Screenshot of ${result.url}`} className="block w-full" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-mist text-sm text-slate-muted">
                    {speedState === "error" ? "The screenshot couldn't be taken." : <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Taking a screenshot of your site…</span>}
                  </div>
                )}
                <p className="break-all px-5 py-3 text-sm text-slate-muted">Your home page: {result.url}</p>
              </div>

              <div className="flex flex-col gap-6 rounded-3xl bg-navy p-8 text-white sm:flex-row sm:items-center">
                <div className="grid h-32 w-32 shrink-0 place-items-center rounded-full bg-white/10 ring-8 ring-white/10">
                  <p className={`font-display text-4xl font-bold ${tone}`}>{pct}%</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold">Your score: {pct}%</p>
                  <p className="mt-2 text-white/80">{result.summary}</p>
                  <p className="mt-2 text-sm text-white/60">We checked {result.pagesChecked.length} pages on your site.</p>
                </div>
              </div>

              {result.priorities.length > 0 && (
                <div className="rounded-3xl border border-slate-line bg-white p-6 sm:p-8">
                  <h3 className="text-lg font-bold text-navy">What to fix first</h3>
                  <div className="mt-4 space-y-4 text-slate-muted">
                    {result.priorities.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-slate-line bg-white p-6 sm:p-8">
                <h3 className="text-lg font-bold text-navy">How each part of your site did</h3>
                <div className="mt-4 space-y-3 text-slate-muted">
                  {result.areas.map((a) => (
                    <p key={a.name}>
                      <strong className="text-navy">{a.name}:</strong> {a.passed} of {a.total} checks passed{a.passed === a.total ? ", so this part is in good shape." : "."}
                    </p>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-line bg-white p-6 sm:p-8">
                <h3 className="text-lg font-bold text-navy">Speed on a phone</h3>
                {speedState === "loading" && <p className="mt-4 flex items-center gap-2 text-sm text-slate-muted"><Loader2 className="h-4 w-4 animate-spin" /> Running Google&apos;s speed test. This can take up to 40 seconds.</p>}
                {speedState === "error" && <p role="alert" className="mt-4 text-sm text-red-700">{speedError}</p>}
                {speed && (
                  <p className="mt-4 text-slate-muted">
                    Google&apos;s speed test gave your site a performance score of {speed.scores.performance} out of 100 on a mobile phone. {speedPassed} of {speed.checks.length} speed checks passed. The test measures how quickly the main content appears and how stable the page is while it loads.
                  </p>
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
