import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import { MiniAudit } from "@/components/sections/MiniAudit";
import { Pricing } from "@/components/sections/Pricing";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Request a Store or Website Audit",
  description: "Request a Shopify CRO, SEO or social media audit for your store or website.",
  path: "/audit",
});

const audits = [
  "Homepage and store structure review",
  "Product page review and optimisation",
  "Mobile speed and user experience",
  "Cart and checkout analysis",
  "Trust and conversion optimisation",
  "SEO, GEO and AEO review",
];

export default function AuditPage() {
  return (
    <>
      <PageHero
        eyebrow="Audit"
        title="Request a store or website audit."
        intro="Tell us about your store or website. We'll review it and send you a prioritised list of what to fix first."
        crumbs={[{ label: "Home", href: "/" }, { label: "Audit" }]}
      />
      <section className="section bg-mist">
        <div className="container">
          <Reveal><MiniAudit /></Reveal>
        </div>
      </section>
      <Pricing />
      <section className="section bg-mist">
        <div className="container grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal className="space-y-6">
            <div className="rounded-3xl bg-navy p-8 text-white">
              <h2 className="text-2xl font-bold">What the audit covers</h2>
              <ul className="mt-5 space-y-3 text-white/70">
                {audits.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative"><ContactForm /></Reveal>
        </div>
      </section>
    </>
  );
}
