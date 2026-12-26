import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const videos = [
  { src: "/videos/customers/customer-video-1.mp4", label: "Customer video 1" },
  { src: "/videos/customers/customer-video-2.mp4", label: "Customer video 2" },
];

export function CustomerVideos() {
  return (
    <section className="section bg-mist">
      <div className="container">
        <SectionHeading eyebrow="Customer Stories" title="Hear it from our customers." align="center" />
        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
          {videos.map((v, i) => (
            <Reveal key={v.src} delay={i * 0.1}>
              <div className="overflow-hidden rounded-3xl bg-navy shadow-lift ring-1 ring-navy/10">
                <video
                  src={v.src}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={v.label}
                  className="aspect-[9/16] w-full object-cover md:aspect-auto md:h-[520px]"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
