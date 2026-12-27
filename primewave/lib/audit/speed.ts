import type { AuditCheck } from "./check";

export type SpeedResult = { checks: AuditCheck[]; scores: { performance: number; accessibility: number; bestPractices: number; seo: number }; screenshot: string | null };

const ms = (v: number | null | undefined) => (typeof v === "number" ? Math.round(v) : null);

/** Real Lighthouse lab test run by Google PageSpeed Insights (mobile). */
export async function runSpeedTest(url: string): Promise<SpeedResult | { error: string }> {
  const params = new URLSearchParams({ url, strategy: "mobile" });
  for (const c of ["performance", "accessibility", "best-practices", "seo"]) params.append("category", c);
  if (process.env.GOOGLE_PSI_API_KEY) params.set("key", process.env.GOOGLE_PSI_API_KEY);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`, { signal: controller.signal });
    if (!res.ok) return { error: "The speed test couldn't run right now. Please try again in a few minutes." };
    const json = await res.json();
    const lh = json.lighthouseResult;
    if (!lh) return { error: "The speed test didn't return results for this page." };
    const cat = lh.categories ?? {};
    const audits = lh.audits ?? {};
    const score = (k: string) => Math.round((cat[k]?.score ?? 0) * 100);
    const scores = { performance: score("performance"), accessibility: score("accessibility"), bestPractices: score("best-practices"), seo: score("seo") };
    const lcp = audits["largest-contentful-paint"]?.numericValue as number | undefined;
    const cls = audits["cumulative-layout-shift"]?.numericValue as number | undefined;
    const tbt = audits["total-blocking-time"]?.numericValue as number | undefined;
    const fcp = audits["first-contentful-paint"]?.numericValue as number | undefined;
    const checks: AuditCheck[] = [
      { label: "Speed score (mobile, 90+)", pass: scores.performance >= 90, detail: `Performance score ${scores.performance}/100 on a mobile phone.` },
      { label: "Largest content paints in 2.5 s", pass: typeof lcp === "number" && lcp <= 2500, detail: `Largest content appears after ${ms(lcp) ?? "?"} ms. Aim for 2,500 ms or less.` },
      { label: "First content appears in 1.8 s", pass: typeof fcp === "number" && fcp <= 1800, detail: `First content appears after ${ms(fcp) ?? "?"} ms. Aim for 1,800 ms or less.` },
      { label: "Layout stays still (CLS 0.1 or less)", pass: typeof cls === "number" && cls <= 0.1, detail: `Layout shift score ${cls !== undefined ? cls.toFixed(3) : "?"}. Aim for 0.1 or less.` },
      { label: "Page is blocked for under 200 ms", pass: typeof tbt === "number" && tbt <= 200, detail: `Blocking time ${ms(tbt) ?? "?"} ms. Aim for 200 ms or less.` },
      { label: "Accessibility score (90+)", pass: scores.accessibility >= 90, detail: `Accessibility score ${scores.accessibility}/100.` },
      { label: "Best practices score (90+)", pass: scores.bestPractices >= 90, detail: `Best practices score ${scores.bestPractices}/100.` },
      { label: "Search engine basics score (90+)", pass: scores.seo >= 90, detail: `Google's SEO score ${scores.seo}/100.` },
    ];
    const screenshot = (audits["final-screenshot"]?.details?.data as string | undefined) ?? null;
    return { checks, scores, screenshot };
  } catch {
    return { error: "The speed test took too long or couldn't reach Google. Please try again." };
  } finally {
    clearTimeout(timer);
  }
}
