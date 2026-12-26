"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { site } from "@/lib/site";

export function Hero() {
  const reduce = useReducedMotion();
  const headline = ["Turning", "Digital", "Potential", "Into", "Business", "Growth."];
  return (
    <section className="dark-section relative isolate overflow-hidden bg-navy pb-20 pt-36 md:pb-28 md:pt-44">
      {/* Background */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-faint [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute -left-40 top-0 h-[560px] w-[560px] animate-drift rounded-full bg-royal/25 blur-[140px]" />
        <div className="absolute -right-20 bottom-0 h-[460px] w-[460px] animate-drift rounded-full bg-electric/15 blur-[140px] [animation-delay:-9s]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-navy" />
      </div>

      <div className="container grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
        <div>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-electric" /> {site.tagline}
          </motion.p>

          <h1 aria-label={site.message} className="mt-8 font-display text-[2.75rem] font-extrabold leading-[1.02] tracking-tightest text-white sm:text-6xl xl:text-[5.2rem]">
            {headline.map((w, i) => (
              <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                  className={`inline-block ${w === "Growth." || w === "Business" ? "text-gradient" : ""}`}
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.3 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-white/65 md:text-xl"
          >
            We help ambitious businesses attract the right audience, build powerful digital experiences and turn opportunities into measurable business growth.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1 }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button href="/audit" className="whitespace-nowrap ring-4 ring-royal/30">Run a Free Audit</Button>
            <Button href="/services" variant="secondary" className="whitespace-nowrap">Explore Our Services</Button>
            <Button href="/contact" variant="secondary" className="whitespace-nowrap">Book a Consultation</Button>
          </motion.div>

          <motion.ul
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
            className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/45"
          >
            {["Serving the UK", "United States", "International markets"].map((m) => (
              <li key={m} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-electric" />{m}</li>
            ))}
          </motion.ul>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.97, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Soft glow behind the photo */}
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-royal/35 via-electric/10 to-transparent blur-3xl" />
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-white/15 lg:aspect-[5/4]">
            <Image
              src="/images/sections/hero-team.jpg"
              alt="Two PrimeWave strategists reviewing campaign results together on a laptop"
              fill
              priority
              sizes="(min-width:1024px) 50vw, 100vw"
              quality={95}
              className="object-cover object-[center_35%] transition-transform duration-[1800ms] ease-out hover:scale-[1.03]"
            />
            {/* Gradient so the photo blends into the navy banner */}
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent" />
            <div aria-hidden className="absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-royal/10 to-transparent mix-blend-overlay" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
