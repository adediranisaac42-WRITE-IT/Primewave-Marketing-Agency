import { lookup } from "node:dns/promises";
import net from "node:net";
import { normaliseUrl, type AuditCheck } from "./check";

const TIMEOUT_MS = 8000;
const MAX_BYTES = 1_000_000;

export type SiteGroup = { name: string; checks: AuditCheck[] };
export type SiteAuditResult = {
  url: string;
  checkedAt: string;
  pagesChecked: string[];
  groups: SiteGroup[];
  missing: string[];
};

type Fetched = { url: string; status: number; html: string; ms: number; isHtml: boolean };
type Link = { url: URL; text: string };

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

/** Fetches a page, following up to 3 redirects, refusing private addresses at every hop. */
async function safeFetch(start: URL): Promise<Fetched | null> {
  let current = start;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    for (let hop = 0; ; hop++) {
      const addrs = await lookup(current.hostname, { all: true }).catch(() => []);
      if (addrs.length === 0 || addrs.some((a) => isPrivateAddress(a.address))) return null;
      const res = await fetch(current, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "PrimeWaveSiteAudit/1.0 (+https://primewavemarketing.agency)", Accept: "text/html" },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        const next = loc && hop < 3 ? normaliseUrl(new URL(loc, current).toString()) : null;
        if (!next) return { url: current.toString(), status: res.status, html: "", ms: Date.now() - started, isHtml: false };
        current = next;
        continue;
      }
      const reader = res.body?.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      if (reader) {
        while (received < MAX_BYTES) {
          const { done, value } = await reader.read().catch(() => ({ done: true, value: undefined }));
          if (done || !value) break;
          chunks.push(value);
          received += value.length;
        }
        await reader.cancel().catch(() => {});
      }
      const html = new TextDecoder().decode(Buffer.concat(chunks)).slice(0, MAX_BYTES);
      const isHtml = (res.headers.get("content-type") ?? "").includes("html") || /<html[\s>]/i.test(html);
      return { url: current.toString(), status: res.status, html, ms: Date.now() - started, isHtml };
    }
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractLinks(html: string, base: URL): Link[] {
  const out: Link[] = [];
  const re = /<a\s[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      const u = new URL(m[1], base);
      if (u.protocol === "http:" || u.protocol === "https:") {
        out.push({ url: u, text: m[2].replace(/<[^>]+>/g, " ").trim().toLowerCase() });
      }
    } catch {
      // ignore malformed links
    }
  }
  return out;
}

const sameSite = (a: URL, b: URL) => a.hostname.replace(/^www\./, "") === b.hostname.replace(/^www\./, "");
const textOf = (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const firstMatch = (html: string, re: RegExp) => (html.match(re)?.[1] ?? "").trim();

function seoChecks(f: Fetched): AuditCheck[] {
  const title = firstMatch(f.html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDesc = firstMatch(f.html, /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i);
  const h1Count = (f.html.match(/<h1[\s>]/gi) ?? []).length;
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(f.html);
  const hasOg = /<meta[^>]+property=["']og:title["']/i.test(f.html);
  const https = f.url.startsWith("https:");
  return [
    { label: "Uses HTTPS", pass: https, detail: https ? "The site is served over a secure connection." : "The site isn't served over HTTPS." },
    { label: "Home page loads", pass: f.status === 200, detail: `The home page responded with status ${f.status}.` },
    { label: "Response time", pass: f.ms < 1500, detail: `The home page took ${f.ms} ms. Under 1,500 ms is a good target.` },
    { label: "Page title", pass: title.length >= 10 && title.length <= 65, detail: title ? `Title is ${title.length} characters. Aim for 10 to 65.` : "No page title was found." },
    { label: "Meta description", pass: metaDesc.length >= 50 && metaDesc.length <= 160, detail: metaDesc ? `Description is ${metaDesc.length} characters. Aim for 50 to 160.` : "No meta description was found." },
    { label: "One main heading (H1)", pass: h1Count === 1, detail: `Found ${h1Count} H1 heading(s). One is recommended.` },
    { label: "Mobile viewport set", pass: hasViewport, detail: hasViewport ? "A viewport tag is set for phones." : "No viewport tag was found, so the page may not scale on phones." },
    { label: "Social sharing tags", pass: hasOg, detail: hasOg ? "Open Graph tags are present." : "No Open Graph tags were found, so shared links may look plain." },
  ];
}

const POLICIES: { key: string; label: string; re: RegExp }[] = [
  { key: "privacy", label: "Privacy policy", re: /privacy/i },
  { key: "terms", label: "Terms of service", re: /terms|conditions/i },
  { key: "refund", label: "Refund or returns policy", re: /refund|return/i },
  { key: "shipping", label: "Shipping policy", re: /shipping|delivery/i },
  { key: "contact", label: "Contact page", re: /contact/i },
];

export async function runSiteAudit(input: string): Promise<SiteAuditResult | { error: string }> {
  const start = normaliseUrl(input);
  if (!start) return { error: "Please enter a valid website address, such as example.com." };
  const home = await safeFetch(start);
  if (!home) return { error: "We couldn't reach that website. Check the address and try again." };
  if (!home.isHtml && home.status !== 200) return { error: `The home page responded with status ${home.status}, so the audit can't continue.` };

  const base = new URL(home.url);
  const links = extractLinks(home.html, base).filter((l) => sameSite(l.url, base));
  const uniq = (list: Link[]) => list.filter((l, i) => list.findIndex((x) => x.url.pathname === l.url.pathname) === i);
  const pathOrText = (l: Link, re: RegExp) => re.test(l.url.pathname) || re.test(l.text);

  const productLinks = uniq(links.filter((l) => /\/products?\//i.test(l.url.pathname))).slice(0, 2);
  const collectionLink = uniq(links.filter((l) => /\/(collections?|category|categories|shop)(\/|$)/i.test(l.url.pathname))).slice(0, 1)[0];
  const cartLink: URL = links.find((l) => /\/cart/i.test(l.url.pathname))?.url ?? new URL("/cart", base);
  const policyLinks = POLICIES.map((p) => ({ ...p, link: links.find((l) => pathOrText(l, p.re)) }));

  // Build the list of pages to fetch (home already fetched).
  const toFetch = new Map<string, URL>();
  productLinks.forEach((l) => toFetch.set(l.url.toString(), l.url));
  if (collectionLink) toFetch.set(collectionLink.url.toString(), collectionLink.url);
  toFetch.set(cartLink.toString(), cartLink);
  policyLinks.forEach((p) => p.link && toFetch.set(p.link.url.toString(), p.link.url));

  const urls = [...toFetch.values()].slice(0, 11);
  const fetched = await Promise.all(urls.map((u) => safeFetch(u)));
  const byUrl = new Map<string, Fetched | null>();
  urls.forEach((u, i) => byUrl.set(u.toString(), fetched[i]));
  const pageOf = (u?: URL) => (u ? byUrl.get(u.toString()) ?? null : null);

  const headerHtml = (home.html.match(/<header[\s\S]*?<\/header>/i)?.[0]) ?? (home.html.match(/<nav[\s\S]*?<\/nav>/i)?.[0]) ?? home.html.slice(0, 20000);
  const footerHtml = home.html.match(/<footer[\s\S]*?<\/footer>/i)?.[0] ?? "";
  const headerLinks = links.filter((l) => headerHtml.includes(l.url.pathname) || headerHtml.toLowerCase().includes(l.text));

  // 1. Header & home page
  const homeGroup: SiteGroup = {
    name: "Header & home page",
    checks: [
      { label: "Navigation menu", pass: headerLinks.length >= 3, detail: `Found ${headerLinks.length} links in the header. Aim for at least 3 clear menu items.` },
      { label: "Search available", pass: /type=["']search["']|name=["']q["']|search/i.test(headerHtml), detail: /type=["']search["']|name=["']q["']|search/i.test(headerHtml) ? "A search option is in the header." : "No search option was found in the header." },
      { label: "Cart link in header", pass: /cart|bag/i.test(headerHtml), detail: /cart|bag/i.test(headerHtml) ? "A cart or bag link is in the header." : "No cart or bag link was found in the header." },
      { label: "Contact details shown", pass: /mailto:|tel:/i.test(home.html), detail: /mailto:|tel:/i.test(home.html) ? "An email or phone link is on the home page." : "No email or phone link was found on the home page." },
      { label: "Social media links", pass: /facebook|instagram|tiktok|twitter|x\.com|youtube|linkedin|pinterest/i.test(home.html), detail: /facebook|instagram|tiktok|twitter|x\.com|youtube|linkedin|pinterest/i.test(home.html) ? "Social media links are present." : "No social media links were found." },
      { label: "Reviews or trust signals", pass: /review|testimonial|trustpilot|guarantee|secure/i.test(home.html), detail: /review|testimonial|trustpilot|guarantee|secure/i.test(home.html) ? "Reviews, testimonials or guarantees are mentioned." : "No reviews, testimonials or guarantees were found on the home page." },
      ...seoChecks(home),
    ],
  };

  // 2. Collections & filters
  const collection = pageOf(collectionLink?.url);
  const collectionGroup: SiteGroup = {
    name: "Collections & filters",
    checks: [
      { label: "Collection or category page", pass: !!collection && collection.status === 200, detail: collectionLink ? `The collection page responded with status ${collection?.status ?? "no response"}.` : "No collection or category page was found in the navigation." },
      { label: "Filter or sort options", pass: !!collection && /filter|sort by|sort-by/i.test(collection.html), detail: collection && /filter|sort by|sort-by/i.test(collection.html) ? "Filter or sort options are available." : "No filter or sort options were found on the collection page." },
    ],
  };

  // 3. Product pages
  const productChecks: AuditCheck[] = [];
  if (productLinks.length === 0) {
    productChecks.push({ label: "Product pages", pass: false, detail: "No product pages were found in the navigation or on the home page." });
  }
  productLinks.forEach((l, i) => {
    const p = pageOf(l.url);
    const h = p?.html ?? "";
    const text = textOf(h);
    const hasImgAlt = (h.match(/<img\b[^>]*\salt=["'][^"']+["']/gi) ?? []).length > 0;
    const n = i + 1;
    productChecks.push(
      { label: `Product ${n}: loads`, pass: !!p && p.status === 200, detail: p ? `Responded with status ${p.status}.` : "The product page couldn't be loaded." },
      { label: `Product ${n}: price shown`, pass: /(£|\$|€|₦)\s?\d|\d[\d,.]*\s?(£|\$|€|₦)/.test(text), detail: /(£|\$|€|₦)\s?\d|\d[\d,.]*\s?(£|\$|€|₦)/.test(text) ? "A price is shown." : "No price was found on this product page." },
      { label: `Product ${n}: add to cart button`, pass: /add to (cart|bag|basket)/i.test(h), detail: /add to (cart|bag|basket)/i.test(h) ? "An add-to-cart button is present." : "No add-to-cart button was found." },
      { label: `Product ${n}: images with alt text`, pass: hasImgAlt, detail: hasImgAlt ? "Product images have alt text." : "No product images with alt text were found." },
      { label: `Product ${n}: description`, pass: text.split(" ").length >= 60, detail: `The page has about ${text.split(" ").length} words of text. Aim for a clear product description.` },
      { label: `Product ${n}: reviews`, pass: /review|rating|stars?\b/i.test(h), detail: /review|rating|stars?\b/i.test(h) ? "Reviews or ratings are shown." : "No reviews or ratings were found on this product page." },
      { label: `Product ${n}: delivery or returns info`, pass: /shipping|delivery|returns?/i.test(text), detail: /shipping|delivery|returns?/i.test(text) ? "Delivery or returns information is mentioned." : "No delivery or returns information was found." },
    );
  });
  const productGroup: SiteGroup = { name: "Product pages", checks: productChecks };

  // 4. Cart & checkout
  const cart = pageOf(cartLink);
  const checkoutFound = /checkout/i.test(headerHtml) || /checkout/i.test(cart?.html ?? "") || /checkout/i.test(home.html);
  const cartGroup: SiteGroup = {
    name: "Cart & checkout",
    checks: [
      { label: "Cart page", pass: !!cart && cart.status === 200, detail: cart ? `The cart page responded with status ${cart.status}.` : "No cart page was found." },
      { label: "Checkout available", pass: checkoutFound, detail: checkoutFound ? "A checkout link or route was found." : "No checkout link or route was found." },
    ],
  };

  // 5. Policies & legal
  const policyChecks: AuditCheck[] = policyLinks.map((p) => {
    const page = pageOf(p.link?.url);
    const inFooter = p.link ? footerHtml.toLowerCase().includes(p.link.url.pathname.toLowerCase()) : false;
    if (!p.link) return { label: p.label, pass: false, detail: `No link to a ${p.label.toLowerCase()} was found.` };
    const ok = !!page && page.status === 200;
    return {
      label: p.label,
      pass: ok,
      detail: ok
        ? (inFooter ? "Linked from the footer and the page loads." : "The page loads, but it isn't linked from the footer.")
        : `The link was found, but the page responded with status ${page?.status ?? "no response"}.`,
    };
  });
  const policyGroup: SiteGroup = { name: "Policies & legal", checks: policyChecks };

  const groups = [homeGroup, collectionGroup, productGroup, cartGroup, policyGroup];
  const missing = groups.flatMap((g) => g.checks.filter((c) => !c.pass).map((c) => `${g.name}: ${c.label}`));
  const pagesChecked = [home.url, ...urls.map((u) => u.toString())];
  return { url: home.url, checkedAt: new Date().toISOString(), pagesChecked, groups, missing };
}
