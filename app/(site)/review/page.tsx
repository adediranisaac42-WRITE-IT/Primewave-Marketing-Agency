import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { ReviewForm } from "@/components/sections/ReviewForm";
import { Reveal } from "@/components/motion/Reveal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Leave a Review",
  description: "Worked with Primewave Marketing Agency? Share your experience and help other business owners choose with confidence.",
  path: "/review",
});

export default function ReviewPage() {
  return (
    <>
      <PageHero
        eyebrow="Client Reviews"
        title="Tell us how we did."
        intro="Thank you for working with Primewave. Your honest feedback helps us improve and helps other business owners choose with confidence."
        crumbs={[{ label: "Home", href: "/" }, { label: "Leave a Review" }]}
      />
      <section className="section bg-surface">
        <div className="container grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal className="space-y-6">
            <div className="rounded-3xl bg-navy p-8 text-white">
              <Heart className="h-7 w-7 text-accent" />
              <h2 className="mt-5 text-2xl font-bold">It takes two minutes</h2>
              <ol className="mt-5 space-y-4 text-white/70">
                <li><span className="font-semibold text-white">1.</span> Choose a star rating.</li>
                <li><span className="font-semibold text-white">2.</span> Tell us what we worked on and how it went.</li>
                <li><span className="font-semibold text-white">3.</span> We check it, then it appears on our website.</li>
              </ol>
            </div>
            <ul className="space-y-3">
              <li className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-muted"><ShieldCheck className="h-5 w-5 shrink-0 text-accent" />Your email stays private and is never shown.</li>
              <li className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-muted"><Sparkles className="h-5 w-5 shrink-0 text-accent" />We publish genuine reviews only, word for word.</li>
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative"><ReviewForm /></Reveal>
        </div>
      </section>
    </>
  );
}
