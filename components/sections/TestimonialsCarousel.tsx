"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, Quote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import type { Testimonial } from "@/lib/data/testimonials";

const reviewDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
};
const siteLabel = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
};

/** Rotating review carousel. The section shell (heading + "Leave a review") lives in Testimonials.tsx. */
export function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = testimonials.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000);
    return () => clearInterval(t);
  }, [n, paused]);

  if (n === 0) return null;
  const t = testimonials[i] ?? testimonials[0];

  return (
    <div className="relative mx-auto mt-14 max-w-3xl text-center" aria-live="polite" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {t.placeholder && (
            <p className="mx-auto mb-6 w-fit rounded-full bg-amber-400 px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Development placeholder — hidden in production
            </p>
          )}
          <Quote aria-hidden className="mx-auto h-10 w-10 text-accent/60" />
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5 }}>
              <blockquote className="mt-6 font-display text-2xl font-medium leading-relaxed text-white md:text-3xl">“{t.quote}”</blockquote>
              <figcaption className="mt-8">
                {t.rating && (
                  <div className="mb-3 flex justify-center gap-1" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, k) => <Star key={k} className="h-4 w-4 fill-accent text-accent" />)}
                  </div>
                )}
                <p className="flex flex-wrap items-center justify-center gap-2 font-semibold text-white">
                  {t.name}
                  {t.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300" title="We've confirmed this is a real Primewave client">
                      <BadgeCheck className="h-3.5 w-3.5" />Verified client
                    </span>
                  )}
                </p>
                {(t.role || t.source || t.date) && (
                  <p className="mt-1 text-sm text-white/50">
                    {[t.role, t.source, t.date ? reviewDate(t.date) : null].filter(Boolean).join(" · ")}
                  </p>
                )}
                {t.website && (
                  <a href={t.website} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                    {siteLabel(t.website)}<ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          {n > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button aria-label="Previous testimonial" onClick={() => setI((i - 1 + n) % n)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white hover:border-accent"><ChevronLeft className="h-5 w-5" /></button>
              <div className="flex gap-2">
                {testimonials.map((_, k) => (
                  <button key={k} aria-label={`Show testimonial ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-accent" : "w-1.5 bg-white/30"}`} />
                ))}
              </div>
              <button aria-label="Next testimonial" onClick={() => setI((i + 1) % n)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white hover:border-accent"><ChevronRight className="h-5 w-5" /></button>
            </div>
          )}
    </div>
  );
}
