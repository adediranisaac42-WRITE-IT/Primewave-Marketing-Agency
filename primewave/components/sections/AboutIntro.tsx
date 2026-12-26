import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { IconKey } from "@/lib/data/services";

const blocks: { icon: IconKey; label: string; photo: string }[] = [
  { icon: "megaphone", label: "Digital Marketing", photo: "/images/about/digital-marketing.jpg" },
  { icon: "monitor", label: "Website Development", photo: "/images/about/website-development.jpg" },
  { icon: "cart", label: "E-commerce Optimisation", photo: "/images/about/ecommerce-optimisation.jpg" },
  { icon: "users", label: "Customer Relationship Management", photo: "/images/about/customer-relationship.jpg" },
];

export function AboutIntro() {
  return (
    <section className="section bg-white">
      <div className="container grid items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="About PrimeWave"
            title="More Than Marketing. A Strategic Partner for Business Growth."
          />
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg leading-relaxed text-slate-muted">
              Growth rarely comes from one channel alone. PrimeWave brings digital marketing, website development,
              e-commerce optimisation and customer relationship management together — so every part of your digital
              presence works towards the same goal.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-slate-muted">
              We start with your business, not a package. Then we build the strategy, systems and experiences that
              attract the right customers and keep them coming back.
            </p>
            <Button href="/about" variant="ghost" className="mt-10">More About Us</Button>
          </Reveal>
        </div>

        <Parallax offset={30}>
          <div className="relative rounded-[2rem] bg-mist p-6 md:p-10">
            <div aria-hidden className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-brand-gradient opacity-20 blur-2xl" />
            <div className="grid grid-cols-2 gap-4">
              {blocks.map((b, i) => (
                <Reveal key={b.label} delay={i * 0.08}>
                  <div className="group relative flex aspect-square flex-col justify-end overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-card">
                    <img src={b.photo} alt="" loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-navy via-navy/90 to-transparent" />
                    <div className="relative space-y-3">
                      <Icon name={b.icon} className="h-7 w-7 text-electric" />
                      <p className="font-display text-lg font-semibold leading-snug">{b.label}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-6 text-center text-sm font-semibold uppercase tracking-[0.2em] text-slate-muted">One integrated growth partner</p>
          </div>
        </Parallax>
      </div>
    </section>
  );
}
