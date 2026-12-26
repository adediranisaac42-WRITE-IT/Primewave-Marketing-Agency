import Image from "next/image";
import { Megaphone, Monitor, ShoppingBag, Users } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

const tiles = [
  { icon: Megaphone, label: "Digital Marketing", photo: "/images/about/digital-marketing.jpg" },
  { icon: Monitor, label: "Website Development", photo: "/images/about/website-development.jpg" },
  { icon: ShoppingBag, label: "E-commerce Optimisation", photo: "/images/about/ecommerce-optimisation.jpg" },
  { icon: Users, label: "Customer Relationship Management", photo: "/images/about/customer-relationship.jpg" },
];

export function AboutIntegrated() {
  return (
    <section className="section bg-white">
      <div className="container grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="space-y-6">
          <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">
            <span className="h-px w-8 bg-royal" />About PrimeWave
          </p>
          <h2 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-navy md:text-5xl">
            More Than Marketing. A Strategic Partner for <span className="text-royal">Business Growth.</span>
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-slate-muted">
            <p>
              Growth rarely comes from one channel alone. PrimeWave brings digital marketing, website development, e-commerce optimisation
              and customer relationship management together — so every part of your digital presence works towards the same goal.
            </p>
            <p>
              We start with your business, not a package. Then we build the strategy, systems and experiences that attract the right customers
              and keep them coming back.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="rounded-[2rem] bg-mist p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {tiles.map((t) => (
              <div key={t.label} className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-navy shadow-card">
                <Image src={t.photo} alt="" fill priority sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-navy via-navy/90 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-end gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-royal text-white shadow-glow">
                    <t.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="text-lg font-bold leading-tight text-white">{t.label}</h3>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-5 text-sm font-semibold uppercase tracking-[0.2em] text-navy">
            <span className="h-px w-12 bg-royal" />One integrated growth partner<span className="h-px w-12 bg-royal" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
