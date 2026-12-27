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
  summary: string;
  priorities: string[];
  areas: { name: string; passed: number; total: number }[];
};

const PLAIN: Record<string, string> = {
  "Uses HTTPS everywhere": "Make every page load over a secure connection.",
  "Server response (TTFB)": "Your server is slow to respond, so visitors wait before anything appears.",
  "Page is compressed": "Turn on page compression so pages download faster.",
  "Caching is set": "Set up caching so returning visitors don't reload everything.",
  "HTML size": "Trim the code on your main page so it loads faster on phones.",
  "Page title (30 to 60 characters)": "Write a clearer page title of 30 to 60 characters that says what you sell.",
  "Meta description (120 to 160 characters)": "Add a 120 to 160 character description so search results explain your page.",
  "Exactly one H1 with text": "Use exactly one clear main heading on each page.",
  "Structured data (JSON-LD)": "Add structured data so search engines and AI tools understand your products.",
  "Images have width and height": "Give images set sizes so the page doesn't jump while it loads.",
  "Images lazy-loaded": "Load images only as they come on screen.",
  "Modern image formats (WebP or AVIF)": "Use WebP or AVIF images to make pages lighter.",
  "Scripts don't block the page": "Load scripts so they don't hold up the page.",
  "Third-party scripts kept low": "Remove apps and scripts you don't use, since each one slows the store.",
  "robots.txt present": "Add a robots.txt file to tell search engines what to index.",
  "XML sitemap": "Publish a sitemap so search engines can find every page.",
  "Custom 404 page": "Set up a proper 'page not found' response for broken links.",
  "AI-readable summary (llms.txt)": "Add an llms.txt file so AI search tools describe your store accurately.",
  "Cart page": "Make sure the cart page works for every shopper.",
  "Checkout available": "Make checkout easy to find from the cart.",
  "Collection or category page": "Create clear collection pages so shoppers can browse.",
  "Filter or sort options": "Add filters and sorting to your collection pages.",
  "Navigation menu": "Give the header a clear menu of at least three items.",
  "Search available": "Add a search option to the header.",
  "Cart link in header": "Show a cart link in the header.",
  "Contact details shown": "Show an email or phone number on the home page.",
  "Social media links": "Link to your social media profiles.",
  "Reviews or trust signals": "Show reviews or guarantees so new visitors trust you.",
  "Privacy policy": "Publish and link a privacy policy.",
  "Terms of service": "Publish and link terms of service.",
  "Refund or returns policy": "Publish and link a refund or returns policy.",
  "Shipping policy": "Publish and link a shipping policy.",
  "Contact page": "Publish a contact page that is easy to find.",
  "Price shown": "Show a clear price on each product.",
  "Add-to-cart button": "Make the add-to-cart button easy to see.",
  "Detailed description (120+ words)": "Write fuller product descriptions that answer shoppers' questions.",
  "Reviews with rating data": "Show product reviews with ratings.",
  "Product structured data": "Add product structured data so search results can show price and stock.",
  "Delivery and returns shown": "Explain delivery and returns on each product page.",
  "At least 3 product images": "Add at least three product photos from different angles.",
  "Every image has alt text": "Describe each product image in its alt text.",
  "Unique page title": "Give each product page its own clear title.",
};

function plainFor(label: string): string {
  const bare = label.replace(/^Product \d+: /, "");
  return PLAIN[bare] ?? PLAIN[label] ?? `Review: ${label.toLowerCase()}.`;
}

type Fetched = { url: string; status: number; html: string; ms: number; isHtml: boolean; headers: Map<string, string> };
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
        if (!next) return { url: current.toString(), status: res.status, html: "", ms: Date.now() - started, isHtml: false, headers: new Map(res.headers.entries()) };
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
      return { url: current.toString(), status: res.status, html, ms: Date.now() - started, isHtml, headers: new Map(res.headers.entries()) };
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
  const h = f.html;
  const title = firstMatch(h, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDesc = firstMatch(h, /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i);
  const h1s = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
  const h2Count = (h.match(/<h2[\s>]/gi) ?? []).length;
  const canonical = firstMatch(h, /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  const lang = firstMatch(h, /<html[^>]*\slang=["']([^"']+)["']/i);
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(h);
  const ogTitle = /<meta[^>]+property=["']og:title["']/i.test(h);
  const ogDesc = /<meta[^>]+property=["']og:description["']/i.test(h);
  const ogImage = /<meta[^>]+property=["']og:image["']/i.test(h);
  const jsonLd = (h.match(/<script[^>]+application\/ld\+json/gi) ?? []).length;
  const noindex = /<meta[^>]+name=["']robots["'][^>]*noindex/i.test(h);
  const favicon = /<link[^>]+rel=["'](?:shortcut )?icon["']/i.test(h);
  const charset = /<meta[^>]+charset=/i.test(h);
  const https = f.url.startsWith("https:");
  const mixed = https && /(src|href)=["']http:\/\//i.test(h);
  const imgs = h.match(/<img\b[^>]*>/gi) ?? [];
  const sized = imgs.filter((t) => /\swidth=/i.test(t) && /\sheight=/i.test(t)).length;
  const lazy = imgs.filter((t) => /loading=["']lazy["']/i.test(t)).length;
  const modern = imgs.filter((t) => /\.(webp|avif)/i.test(t)).length;
  const headScripts = (h.match(/<script[^>]+src=/gi) ?? []).filter((t) => !/\b(async|defer)\b/i.test(t)).length;
  const thirdParty = (h.match(/<script[^>]+src=["']https?:\/\/[^"']+/gi) ?? []).filter((t) => !t.includes(f.url.split("/")[2])).length;
  const bytes = new TextEncoder().encode(h).length;
  const enc = f.headers.get("content-encoding") ?? "";
  const cache = f.headers.get("cache-control") ?? "";
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
  const check = (label: string, pass: boolean, detail: string): AuditCheck => ({ label, pass, detail });

  return [
    check("Uses HTTPS everywhere", https && !mixed, !https ? "The site isn't served over HTTPS." : mixed ? "The page loads some resources over http://, which browsers flag as insecure." : "Served over HTTPS with no insecure resources."),
    check("Home page loads", f.status === 200, `The home page responded with status ${f.status}.`),
    check("Server response (TTFB)", f.ms < 600, `The home page responded in ${f.ms} ms. Aim for under 600 ms.`),
    check("Page is compressed", /br|gzip/i.test(enc), enc ? `Served with ${enc} compression.` : "No compression (gzip or br) was found, so pages download slower."),
    check("Caching is set", cache.length > 0 && !/no-store/i.test(cache), cache ? `Cache-Control is "${cache}".` : "No Cache-Control header was found, so repeat visits reload everything."),
    check("HTML size", bytes <= 200_000, `The HTML is ${Math.round(bytes / 1024)} KB. Aim for under 200 KB.`),
    check("Page title (30 to 60 characters)", title.length >= 30 && title.length <= 60, title ? `Title is ${title.length} characters.` : "No page title was found."),
    check("Meta description (120 to 160 characters)", metaDesc.length >= 120 && metaDesc.length <= 160, metaDesc ? `Description is ${metaDesc.length} characters.` : "No meta description was found."),
    check("Exactly one H1 with text", h1s.length === 1, `Found ${h1s.length} H1 heading(s) with text.`),
    check("Supporting H2 headings", h2Count >= 2, `Found ${h2Count} H2 heading(s). Aim for at least 2.`),
    check("Canonical link", canonical.length > 0, canonical ? "A canonical link is set." : "No canonical link was found."),
    check("Not hidden from search", !noindex, noindex ? "The page is set to noindex, so search engines won't list it." : "Search engines are allowed to index the page."),
    check("Declared language", lang.length > 0, lang ? `Language is declared as "${lang}".` : "The <html> tag has no lang attribute."),
    check("Mobile viewport", hasViewport, hasViewport ? "A viewport tag is set." : "No viewport tag was found, so the page may not scale on phones."),
    check("Character encoding declared", charset, charset ? "Character set is declared." : "No charset meta tag was found."),
    check("Favicon", favicon, favicon ? "A favicon is set." : "No favicon was found."),
    check("Social sharing: title, description and image", ogTitle && ogDesc && ogImage, `Open Graph tags: title ${ogTitle ? "yes" : "no"}, description ${ogDesc ? "yes" : "no"}, image ${ogImage ? "yes" : "no"}.`),
    check("Structured data (JSON-LD)", jsonLd > 0, jsonLd ? `Found ${jsonLd} structured data block(s).` : "No structured data was found. It helps search engines and AI answers understand your store."),
    check("Images have width and height", imgs.length === 0 || pct(sized, imgs.length) >= 80, `${pct(sized, imgs.length)}% of images declare their size, so the layout doesn't jump while loading. Aim for 80%+.`),
    check("Images lazy-loaded", imgs.length === 0 || pct(lazy, imgs.length) >= 50, `${pct(lazy, imgs.length)}% of images load lazily. Aim for 50%+ (images below the fold).`),
    check("Modern image formats (WebP or AVIF)", imgs.length === 0 || pct(modern, imgs.length) >= 50, `${pct(modern, imgs.length)}% of images use WebP or AVIF. Aim for 50%+.`),
    check("Scripts don't block the page", headScripts <= 2, `${headScripts} script(s) load without async or defer. Aim for 2 or fewer.`),
    check("Third-party scripts kept low", thirdParty <= 8, `${thirdParty} third-party script(s) load on the home page. Aim for 8 or fewer.`),
    check("Security headers: HSTS", f.headers.has("strict-transport-security"), f.headers.has("strict-transport-security") ? "HSTS is set." : "No Strict-Transport-Security header was found."),
    check("Security headers: content security and framing", f.headers.has("content-security-policy") || f.headers.has("x-frame-options"), f.headers.has("content-security-policy") || f.headers.has("x-frame-options") ? "A content security or framing header is set." : "No Content-Security-Policy or X-Frame-Options header was found."),
    check("Security headers: content type and referrer", f.headers.has("x-content-type-options") && f.headers.has("referrer-policy"), `X-Content-Type-Options ${f.headers.has("x-content-type-options") ? "set" : "missing"}, Referrer-Policy ${f.headers.has("referrer-policy") ? "set" : "missing"}.`),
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

  const robotsUrl = new URL("/robots.txt", base);
  const sitemapUrl = new URL("/sitemap.xml", base);
  const missingUrl = new URL(`/this-page-should-not-exist-${Date.now()}`, base);
  const llmsUrl = new URL("/llms.txt", base);
  [robotsUrl, sitemapUrl, missingUrl, llmsUrl].forEach((u) => toFetch.set(u.toString(), u));
  const urls = [...toFetch.values()].slice(0, 15);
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
    const words = text.split(" ").length;
    const imgs = h.match(/<img\b[^>]*>/gi) ?? [];
    const imgsWithAlt = imgs.filter((t) => /\salt=["'][^"']+["']/i.test(t)).length;
    const productSchema = /"@type"\s*:\s*"Product"/i.test(h);
    const ratingSchema = /aggregateRating/i.test(h);
    const title = firstMatch(h, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const n = i + 1;
    productChecks.push(
      { label: `Product ${n}: page loads`, pass: !!p && p.status === 200, detail: p ? `Responded with status ${p.status}.` : "The product page couldn't be loaded." },
      { label: `Product ${n}: price shown`, pass: /(£|\$|€|₦)\s?\d|\d[\d,.]*\s?(£|\$|€|₦)/.test(text), detail: /(£|\$|€|₦)\s?\d|\d[\d,.]*\s?(£|\$|€|₦)/.test(text) ? "A price is shown." : "No price was found on this product page." },
      { label: `Product ${n}: add to cart button`, pass: /add to (cart|bag|basket)/i.test(h), detail: /add to (cart|bag|basket)/i.test(h) ? "An add-to-cart button is present." : "No add-to-cart button was found." },
      { label: `Product ${n}: at least 3 product images`, pass: imgs.length >= 3, detail: `Found ${imgs.length} image(s). Aim for at least 3, from different angles.` },
      { label: `Product ${n}: every image has alt text`, pass: imgs.length > 0 && imgsWithAlt === imgs.length, detail: `${imgsWithAlt} of ${imgs.length} image(s) have descriptive alt text.` },
      { label: `Product ${n}: detailed description (120+ words)`, pass: words >= 120, detail: `The page has about ${words} words. Aim for at least 120 words of product detail.` },
      { label: `Product ${n}: reviews with rating data`, pass: ratingSchema, detail: ratingSchema ? "Review ratings are marked up for search engines." : "No review ratings with structured data were found." },
      { label: `Product ${n}: product structured data`, pass: productSchema, detail: productSchema ? "Product structured data is present." : "No Product structured data was found, so search engines may not show price or stock." },
      { label: `Product ${n}: delivery and returns shown`, pass: /shipping|delivery/i.test(text) && /returns?|refund/i.test(text), detail: `Delivery info ${/shipping|delivery/i.test(text) ? "found" : "missing"}, returns info ${/returns?|refund/i.test(text) ? "found" : "missing"}.` },
      { label: `Product ${n}: unique page title`, pass: title.length >= 30 && title.length <= 60, detail: title ? `Title is ${title.length} characters. Aim for 30 to 60.` : "No page title was found." },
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

  const robots = pageOf(robotsUrl);
  const sitemap = pageOf(sitemapUrl);
  const notFound = pageOf(missingUrl);
  const llms = pageOf(llmsUrl);
  const robotsOk = !!robots && robots.status === 200 && robots.html.length > 0;
  const technicalGroup: SiteGroup = {
    name: "Technical & search files",
    checks: [
      { label: "robots.txt present", pass: robotsOk, detail: robotsOk ? "A robots.txt file is in place." : "No robots.txt file was found." },
      { label: "robots.txt points to a sitemap", pass: robotsOk && /sitemap:/i.test(robots?.html ?? ""), detail: robotsOk && /sitemap:/i.test(robots?.html ?? "") ? "robots.txt links to the sitemap." : "robots.txt doesn't link to a sitemap." },
      { label: "XML sitemap", pass: !!sitemap && sitemap.status === 200 && /<urlset|<sitemapindex/i.test(sitemap.html), detail: sitemap && sitemap.status === 200 ? "An XML sitemap is available." : "No XML sitemap was found at /sitemap.xml." },
      { label: "Custom 404 page", pass: !!notFound && notFound.status === 404, detail: notFound ? `A missing page returns status ${notFound.status}. It should return 404.` : "Couldn't test the missing-page response." },
      { label: "AI-readable summary (llms.txt)", pass: !!llms && llms.status === 200 && llms.html.length > 0, detail: llms && llms.status === 200 ? "An llms.txt file helps AI tools understand your store." : "No llms.txt file was found. It helps AI search tools describe your store accurately." },
    ],
  };

  const groups = [homeGroup, collectionGroup, productGroup, cartGroup, policyGroup, technicalGroup];
  const missing = groups.flatMap((g) => g.checks.filter((c) => !c.pass).map((c) => `${g.name}: ${c.label}`));
  const pagesChecked = [home.url, ...urls.map((u) => u.toString())];
  const all = groups.flatMap((g) => g.checks);
  const passed = all.filter((c) => c.pass).length;
  const areas = groups.map((g) => ({ name: g.name, passed: g.checks.filter((c) => c.pass).length, total: g.checks.length }));
  const weakest = [...areas].sort((a, b) => a.passed / a.total - b.passed / b.total).slice(0, 2).map((a) => a.name.toLowerCase());
  const summary = `Your site passed ${passed} of ${all.length} checks. The biggest gaps are in ${weakest.join(" and ")}.`;
  const priorities: string[] = [];
  for (const g of groups) for (const c of g.checks) {
    if (c.pass) continue;
    const line = plainFor(c.label);
    if (!priorities.includes(line)) priorities.push(line);
  }
  return { url: home.url, checkedAt: new Date().toISOString(), pagesChecked, groups, missing, summary, priorities: priorities.slice(0, 5), areas };
}
