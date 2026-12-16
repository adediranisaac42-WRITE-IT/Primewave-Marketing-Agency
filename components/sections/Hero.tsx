"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ctas, site } from "@/lib/site";

const TITLE = "Digital Experiences That Move Businesses Forward.";
const LEAD = "Digital Experiences That";

/** Phrases typed after the lead words, one after another, on a loop. */
const PHRASES = [
  "Move Businesses Forward.",
  "Grow Shopify Stores.",
  "Turn Clicks Into Sales.",
  "Scale Brands Worldwide.",
];

/** Background photos that crossfade behind the copy. */
const SLIDES = [
  { src: "/images/hero-team.webp", position: "object-[60%_center]" },
  { src: "/images/process-bg.webp", position: "object-[65%_center]" },
  { src: "/images/services/ecommerce-growth-strategy.webp", position: "object-center" },
  { src: "/images/services/shopify-website-development.webp", position: "object-center" },
];

const SLIDE_MS = 6500;
const TYPE_MS = 70;
const DELETE_MS = 35;
const HOLD_MS = 2200;
const START_DELAY_MS = 900;

/** Types each phrase out, holds it, deletes it, then moves to the next. */
function useTypedPhrase(enabled: boolean) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(enabled ? "" : PHRASES[0]);
  const [phase, setPhase] = useState<"wait" | "typing" | "holding" | "deleting">(enabled ? "wait" : "holding");

  useEffect(() => {
    if (!enabled) return;
    const phrase = PHRASES[index];
    let t: ReturnType<typeof setTimeout>;

    if (phase === "wait") {
      t = setTimeout(() => setPhase("typing"), START_DELAY_MS);
    } else if (phase === "typing") {
      if (text.length < phrase.length) {
        t = setTimeout(() => setText(phrase.slice(0, text.length + 1)), TYPE_MS);
      } else {
        t = setTimeout(() => setPhase("deleting"), HOLD_MS);
      }
    } else if (phase === "deleting") {
      if (text.length > 0) {
        t = setTimeout(() => setText(phrase.slice(0, text.length - 1)), DELETE_MS);
      } else {
        t = setTimeout(() => {
          setIndex((i) => (i + 1) % PHRASES.length);
          setPhase("typing");
        }, 300);
      }
    }
    return () => clearTimeout(t);
  }, [enabled, index, phase, text]);

  return text;
}

/** Photo-led hero: rotating photos on the right, fading into the dark background behind the copy. */
export function Hero() {
  const reduce = useReducedMotion();
  const animate = !reduce;
  const leadWords = LEAD.split(" ");
  const typed = useTypedPhrase(animate);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [animate]);

  const current = SLIDES[slide];

  return (
    <section className="dark-section relative isolate overflow-hidden bg-deep pb-20 pt-36 md:pb-28 md:pt-44 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-28">
      {/* Background photos + overlays */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <motion.div
          initial={animate ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[64%]"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={current.src}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
            >
              {/* Slow zoom and drift while each photo is on screen */}
              <motion.div
                className="absolute inset-0"
                initial={animate ? { scale: 1.12, x: "2%" } : false}
                animate={animate ? { scale: 1.02, x: "-2%" } : undefined}
                transition={{ duration: (SLIDE_MS + 1400) / 1000, ease: "linear" }}
              >
                <Image
                  src={current.src}
                  alt=""
                  fill
                  priority={slide === 0}
                  sizes="(min-width: 1024px) 64vw, 100vw"
                  className={`object-cover ${current.position}`}
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {/* Mobile: even dark wash so text stays readable over the photo */}
        <div className="absolute inset-0 bg-deep/80 lg:hidden" />
        {/* Desktop: solid on the left, fading into the photo */}
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,#080D16_0%,#080D16_36%,rgba(8,13,22,.75)_50%,rgba(8,13,22,.15)_70%,rgba(8,13,22,0)_100%)] lg:block" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-deep/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-deep to-transparent" />
        {/* Soft glow that drifts slowly behind the copy */}
        <motion.div
          className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-accent/15 blur-[150px]"
          animate={animate ? { x: [0, 160, 40, 0], y: [0, -80, 90, 0], opacity: [0.8, 1, 0.7, 0.8] } : undefined}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="container">
        <div className="max-w-2xl">
          <motion.p
            initial={animate ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass inline-flex items-center gap-2.5 rounded-full py-2 pl-2.5 pr-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/80"
          >
            <Image src="/images/primewave-logo-mark.webp" alt="" width={22} height={21} className="h-5 w-auto" /> {site.tagline}
          </motion.p>

          <h1
            aria-label={TITLE}
            className="mt-8 font-display text-[2.9rem] font-extrabold leading-[1.02] tracking-tightest text-white sm:text-6xl xl:text-[5.4rem]"
          >
            <span className="sr-only">{TITLE}</span>
            {leadWords.map((w, i) => (
              <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={animate ? { y: "110%" } : false}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.3 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
            {/* Typed phrase; min height keeps the layout from jumping as it types */}
            <span aria-hidden className="block min-h-[2.1em] pb-[0.1em] text-accent">
              {typed}
              {animate && (
                <motion.span
                  className="ml-1 inline-block h-[0.85em] w-[0.08em] translate-y-[0.08em] bg-accent align-baseline"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              )}
            </span>
          </h1>

          <motion.p
            initial={animate ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 md:text-xl"
          >
            We build high-performing websites and intelligent marketing systems that help ambitious brands attract
            customers, improve conversions and scale with confidence.
          </motion.p>

          <motion.div
            initial={animate ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button href={ctas.project.href} className="!px-8 !py-4 text-base">{ctas.project.label}</Button>
            <Button href={ctas.call.href} variant="secondary" arrow={false} className="!px-8 !py-4 text-base">
              <span className="inline-flex items-center gap-2.5">
                <CalendarDays aria-hidden className="h-5 w-5" />
                {ctas.call.label}
              </span>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
