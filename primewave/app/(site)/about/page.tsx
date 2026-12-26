import Image from "next/image";
import { PageHero } from "@/components/sections/PageHero";
import { Founder } from "@/components/sections/Founder";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { Process } from "@/components/sections/Process";
import { FinalCta } from "@/components/sections/FinalCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { HeroVisual } from "@/components/sections/HeroVisual";
import { AboutIntegrated } from "@/components/inner/AboutIntegrated";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About Us",
  description: "PrimeWave Marketing Agency combines digital marketing, website development, e-commerce growth and CRM to help ambitious businesses grow.",
  path: "/about",
});

const audiences = [
  "E-commerce business owners", "Shopify store owners", "Dropshipping businesses", "Startups and entrepreneurs",
  "Fashion and beauty brands", "Pet and lifestyle businesses", "Established businesses seeking digital growth",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About PrimeWave"
        title="More Than Marketing. A Strategic Partner for Business Growth."
        intro="We help businesses strengthen their digital presence, attract qualified customers, improve website performance, increase conversions and build stronger customer relationships."
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        visual={<HeroVisual />}
      />
      <section className="section bg-white">
        <div className="container grid gap-16 lg:grid-cols-2">
          <SectionHeading eyebrow="Our Mission" title="Turning digital potential into business growth." />
          <Reveal delay={0.15} className="space-y-5 text-lg leading-relaxed text-slate-muted">
            <p>
              Many businesses have the right product but the wrong digital foundations — a website that doesn&apos;t convert,
              marketing without direction, or customer data scattered across tools.
            </p>
            <p>
              PrimeWave exists to fix that. We bring strategy, marketing, web development, e-commerce and CRM together under one roof,
              so every part of your online presence pulls in the same direction.
            </p>
            <p>We work with businesses in the United Kingdom, the United States and international markets.</p>
          </Reveal>
        </div>
      </section>
      <AboutIntegrated />
      <section className="section bg-mist">
        <div className="container">
          <SectionHeading eyebrow="Who We Help" title="Built for ambitious businesses." />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a, i) => (
              <Reveal as="li" key={a} delay={i * 0.05} className="rounded-2xl border border-slate-line bg-white p-6 font-semibold text-navy shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-royal/40 hover:shadow-lift">{a}</Reveal>
            ))}
            <Reveal as="li" delay={audiences.length * 0.05} className="relative grid place-items-center overflow-hidden rounded-2xl bg-navy p-6 shadow-lift">
              <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-royal/40 blur-3xl" />
              <Image src="/images/primewave-mark.png" alt="" width={64} height={64} className="relative h-14 w-14 object-contain" />
            </Reveal>
          </ul>
        </div>
      </section>
      <div id="founder"><Founder cta={false} /></div>
      <WhyChoose />
      <Process />
      <FinalCta />
    </>
  );
}
