import Link from "next/link";
import { Eye, Globe2, Lock, ShieldCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";

/** Trust strip built only from commitments the site already makes elsewhere. */
const points = [
  { icon: ShieldCheck, title: "Clear scope first", body: "You receive a clear, prioritised plan with scope, timelines and how success will be measured." },
  { icon: Eye, title: "Full transparency", body: "Regular updates and full transparency while we execute the agreed work." },
  { icon: Globe2, title: "UK, US & international", body: "We work with businesses in the United Kingdom, the United States and international markets." },
  { icon: Lock, title: "Your data, handled properly", body: "See how we look after information in our privacy policy.", href: "/privacy-policy" },
];

export function TrustBar() {
  return (
    <section aria-label="Why work with PrimeWave" className="border-y border-slate-line bg-white">
      <div className="container py-14">
        <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <StaggerItem key={p.title} className="group flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mist text-royal transition-colors duration-300 group-hover:bg-royal group-hover:text-white">
                <p.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-bold text-navy">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-muted">
                  {p.body}
                  {p.href && <> <Link href={p.href} className="font-semibold text-royal underline-offset-4 hover:underline">Read it</Link></>}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
