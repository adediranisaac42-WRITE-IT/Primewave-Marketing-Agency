import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";

const tiers = [
  {
    name: "Standard audit",
    price: "$50",
    cadence: "One-time payment",
    description: "A full written review of your store or website, with a prioritised list of what to fix first.",
    points: [
      "Home page, header and navigation review",
      "Product, collection, cart and checkout review",
      "Policy pages and trust signals check",
      "SEO and page speed review",
      "Prioritised written report",
    ],
    cta: "Request a standard audit",
  },
  {
    name: "Audit & implementation",
    price: "$250",
    cadence: "One-time payment",
    description: "Everything in the standard audit, plus we carry out the agreed fixes for you.",
    points: [
      "Everything in the standard audit",
      "Agreed fixes made on your store or website",
      "SEO and page speed improvements applied",
      "Follow-up check after the changes",
    ],
    cta: "Request audit & implementation",
    featured: true,
  },
  {
    name: "Marketing services",
    price: "$1,000 – $5,000",
    cadence: "Starting range, whatever your goal",
    description: "Growth marketing built around your goals, with the scope agreed before work begins.",
    points: [
      "Strategy and campaign set-up",
      "Ongoing management and optimisation",
      "Clear monthly reporting",
      "Scope agreed before any work begins",
    ],
    cta: "Discuss marketing",
  },
];

export function Pricing() {
  return (
    <section className="section bg-white">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-royal">Pricing</p>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">Clear prices, in US dollars.</h2>
          <p className="mt-4 text-slate-muted">Start with the standard audit, then choose the next step that fits your business. To order or ask a question, message us on WhatsApp or Fiverr.</p>
        </div>
        <div className="mt-14 grid items-stretch gap-6 md:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className={`flex h-full flex-col rounded-3xl border p-8 ${t.featured ? "border-royal bg-navy text-white shadow-lift" : "border-slate-line bg-white shadow-card"}`}>
              <p className={`text-sm font-bold uppercase tracking-[0.16em] ${t.featured ? "text-electric" : "text-royal"}`}>{t.name}</p>
              <p className={`mt-4 font-display text-4xl font-bold ${t.featured ? "text-white" : "text-navy"}`}>{t.price}</p>
              <p className={`mt-1 text-sm ${t.featured ? "text-white/60" : "text-slate-muted"}`}>{t.cadence}</p>
              <p className={`mt-5 leading-relaxed ${t.featured ? "text-white/75" : "text-slate-muted"}`}>{t.description}</p>
              <ul className="mt-6 space-y-3">
                {t.points.map((p) => (
                  <li key={p} className="flex gap-3 text-sm">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${t.featured ? "text-electric" : "text-royal"}`} />
                    <span className={t.featured ? "text-white/85" : "text-slate-ink"}>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                {site.contact.whatsapp && (
                  <Button href={`${site.contact.whatsapp}?text=${encodeURIComponent(`Hello PrimeWave, I'd like to ${t.cta.toLowerCase()}.`)}`} variant={t.featured ? "primary" : "ghost"} className="w-full justify-center">{t.cta}</Button>
                )}
                {site.social.fiverr && (
                  <a href={site.social.fiverr} target="_blank" rel="noopener noreferrer" className={`text-center text-sm font-semibold underline ${t.featured ? "text-electric" : "text-royal"}`}>Or order on Fiverr</a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
