import { lookup } from "node:dns/promises";
import net from "node:net";

export type AuditCheck = { label: string; pass: boolean; detail: string };
export type MiniAuditResult = { url: string; checkedAt: string; responseMs: number; status: number; checks: AuditCheck[] };

const MAX_BYTES = 1_000_000;
const TIMEOUT_MS = 8000;

function isPrivateAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
  }
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb");
  }
  return true;
}

export function normaliseUrl(input: string): URL | null {
  let raw = input.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.username || u.password) return null;
    return u;
  } catch {
    return null;
  }
}

export async function runMiniAudit(input: string): Promise<MiniAuditResult | { error: string }> {
  const url = normaliseUrl(input);
  if (!url) return { error: "Please enter a valid website address, such as example.com." };
  if (url.hostname.length > 253) return { error: "That address is too long." };

  let addresses: { address: string }[];
  try {
    addresses = await lookup(url.hostname, { all: true });
  } catch {
    return { error: "We couldn't find that website. Check the address and try again." };
  }
  if (addresses.length === 0 || addresses.some((a) => isPrivateAddress(a.address))) {
    return { error: "That address can't be audited." };
  }

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let current = url;
  let res: Response;
  try {
    // Follow up to 3 redirects (for example http→https or bare domain→www),
    // checking every hop so private addresses are still refused.
    for (let hop = 0; ; hop++) {
      res = await fetch(current, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "PrimeWaveMiniAudit/1.0 (+https://primewaveagency.com)", Accept: "text/html" },
      });
      if (!(res.status >= 300 && res.status < 400)) break;
      const loc = res.headers.get("location");
      if (!loc || hop >= 2) {
        clearTimeout(timer);
        return { error: "The site redirects too many times. Please enter its final address directly." };
      }
      const next = normaliseUrl(new URL(loc, current).toString());
      if (!next) {
        clearTimeout(timer);
        return { error: "The site redirects to an address that can't be audited." };
      }
      const hopAddrs = await lookup(next.hostname, { all: true }).catch(() => []);
      if (hopAddrs.length === 0 || hopAddrs.some((a) => isPrivateAddress(a.address))) {
        clearTimeout(timer);
        return { error: "That address can't be audited." };
      }
      current = next;
    }
  } catch {
    clearTimeout(timer);
    return { error: "The website didn't respond in time or refused the connection." };
  }
  const responseMs = Date.now() - started;

  const reader = res.body?.getReader();
  let received = 0;
  const chunks: Uint8Array[] = [];
  if (reader) {
    while (received < MAX_BYTES) {
      const { done, value } = await reader.read().catch(() => ({ done: true, value: undefined }));
      if (done || !value) break;
      chunks.push(value);
      received += value.length;
    }
    await reader.cancel().catch(() => {});
  }
  clearTimeout(timer);
  const html = new TextDecoder().decode(Buffer.concat(chunks)).slice(0, MAX_BYTES);
  const isHtml = (res.headers.get("content-type") ?? "").includes("html") || /<html[\s>]/i.test(html);

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const metaDesc = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i))?.[1]?.trim() ?? "";
  const h1Count = (html.match(/<h1[\s>]/gi) ?? []).length;
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const lang = html.match(/<html[^>]*\slang=["']([^"']+)["']/i)?.[1] ?? "";
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const imgsNoAlt = imgs.filter((tag) => !/\salt=/i.test(tag)).length;
  const hasOg = /<meta[^>]+property=["']og:title["']/i.test(html);
  const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);

  const checks: AuditCheck[] = [
    { label: "Uses HTTPS", pass: current.protocol === "https:", detail: current.protocol === "https:" ? "The site is served over a secure connection." : "The site isn't served over HTTPS." },
    { label: "Page loads successfully", pass: res.status === 200, detail: `The server responded with status ${res.status}.` },
    { label: "Response time", pass: responseMs < 1500, detail: `The first response took ${responseMs} ms. Under 1,500 ms is a good target.` },
    { label: "Page is HTML", pass: isHtml, detail: isHtml ? "The page returned HTML content." : "The page didn't return HTML, so the other checks couldn't run." },
    { label: "Page title", pass: title.length >= 10 && title.length <= 65, detail: title ? `Title is ${title.length} characters. Aim for 10 to 65.` : "No page title was found." },
    { label: "Meta description", pass: metaDesc.length >= 50 && metaDesc.length <= 160, detail: metaDesc ? `Description is ${metaDesc.length} characters. Aim for 50 to 160.` : "No meta description was found." },
    { label: "One main heading (H1)", pass: h1Count === 1, detail: `Found ${h1Count} H1 heading(s). One is recommended.` },
    { label: "Mobile viewport set", pass: hasViewport, detail: hasViewport ? "A viewport meta tag is set for mobile devices." : "No viewport meta tag was found, so the page may not scale on phones." },
    { label: "Language declared", pass: lang.length > 0, detail: lang ? `The page declares the language as "${lang}".` : "The <html> tag has no lang attribute." },
    { label: "Images have alt text", pass: imgs.length === 0 || imgsNoAlt === 0, detail: imgs.length === 0 ? "No images were found on the page." : `${imgsNoAlt} of ${imgs.length} image(s) have no alt attribute.` },
    { label: "Canonical link", pass: hasCanonical, detail: hasCanonical ? "A canonical link is set." : "No canonical link was found." },
    { label: "Social sharing tags (Open Graph)", pass: hasOg, detail: hasOg ? "An og:title tag is present." : "No Open Graph tags were found, so shared links may look plain." },
  ];

  return { url: current.toString(), checkedAt: new Date().toISOString(), responseMs, status: res.status, checks };
}
