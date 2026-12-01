import { MessageSquarePlus } from "lucide-react";
import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { getPublishedTestimonials } from "@/lib/testimonials";

/**
 * "What clients say": approved reviews (managed in /admin/reviews) plus a button for clients
 * to leave their own review on /review. Always shown so clients can find where to leave one.
 */
export async function Testimonials() {
  const items = await getPublishedTestimonials();

  return (
    <section id="reviews" className="dark-section section relative overflow-hidden bg-surface">
      <div className="container">
        <SectionHeading dark eyebrow="Client Reviews" title="What clients say." align="center" />
        {items.length > 0 ? (
          <TestimonialsCarousel testimonials={items} />
        ) : (
          <Reveal>
            <p className="mx-auto mt-8 max-w-xl text-center text-lg text-white/65">
              Worked with us? We&apos;d love to hear how it went. Your feedback helps other business owners choose with confidence.
            </p>
          </Reveal>
        )}
        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-3">
              <Button href="/review" arrow={false}>
                <span className="flex items-center gap-2"><MessageSquarePlus className="h-4 w-4" />Leave a Review</span>
              </Button>
              {site.social.fiverr && (
                <a href={site.social.fiverr} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[15px] font-semibold text-white transition hover:border-white/40 hover:bg-white/5">
                  See Our Reviews on Fiverr ↗
                </a>
              )}
            </div>
            <p className="text-xs text-white/45">Website reviews appear here once approved. Fiverr reviews are verified by Fiverr.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
