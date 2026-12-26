"use client";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";

const defaultSteps = [
  { title: "Discover", body: "Understand the business, goals and challenges." },
  { title: "Strategize", body: "Develop a tailored digital growth strategy." },
  { title: "Implement", body: "Execute the agreed solutions." },
  { title: "Optimize", body: "Review performance and improve results." },
];

/** Scroll-linked timeline: the connecting line draws as you scroll through the steps. */
export function Process({
  steps = defaultSteps, eyebrow = "Our Process", title = "A clear path from idea to impact.",
}: { steps?: { title: string; body: string }[]; eyebrow?: string; title?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scale = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="dark-section section relative isolate overflow-hidden bg-navy">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image src="/images/services/growth-strategy.jpg" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/90 to-royal/60" />
      </div>
      <div className="container relative">
        <SectionHeading dark eyebrow={eyebrow} title={title} align="center" />
        <ol ref={ref} className="relative mx-auto mt-20 max-w-3xl">
          <div aria-hidden className="absolute bottom-0 left-[27px] top-0 w-px bg-white/15 md:left-1/2" />
          <motion.div aria-hidden style={{ scaleY: reduce ? 1 : scale }} className="absolute bottom-0 left-[27px] top-0 w-px origin-top bg-brand-gradient md:left-1/2" />
          {steps.map((s, i) => {
            const right = i % 2 === 1;
            return (
              <li key={s.title} className="relative grid grid-cols-[56px_1fr] gap-6 pb-16 last:pb-0 md:grid-cols-2 md:gap-16">
                <motion.span
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                  className="relative z-10 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-royal to-electric font-display text-sm font-bold text-white shadow-glow ring-4 ring-navy md:absolute md:left-1/2 md:-translate-x-1/2"
                >
                  {String(i + 1).padStart(2, "0")}
                </motion.span>
                <motion.div
                  initial={reduce ? false : { opacity: 0, x: right ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className={`glass relative overflow-hidden rounded-3xl p-7 shadow-xl shadow-black/30 md:col-span-1 ${right ? "md:col-start-2" : "md:col-start-1 md:text-right"}`}
                >
                  <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-electric/20 blur-2xl" />
                  <h3 className="relative font-display text-2xl font-bold text-white">{s.title}</h3>
                  <p className="relative mt-3 leading-relaxed text-white/75">{s.body}</p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
