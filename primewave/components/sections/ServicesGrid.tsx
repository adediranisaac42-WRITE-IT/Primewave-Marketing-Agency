import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { services } from "@/lib/data/services";

export function ServicesGrid({ heading = true, visuals = false }: { heading?: boolean; visuals?: boolean }) {
  return (
    <section id="services" className="section bg-[#F2F7FD]">
      <div className="container">
        {heading && (
          <SectionHeading
            eyebrow="Core Services"
            title="Everything your business needs to grow online."
            intro="Six integrated capabilities. One strategic partner. Explore each service to see how we can help."
          />
        )}
        <Stagger className="-mx-5 mt-16 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:gap-6 md:overflow-visible md:p-0 md:grid-cols-2 lg:grid-cols-6 [&::-webkit-scrollbar]:hidden">
          {services.map((s, i) => (
            <div key={s.slug} className={`w-[82%] shrink-0 snap-center md:w-auto md:shrink lg:col-span-2 ${services.length % 3 && i >= services.length - (services.length % 3) ? "lg:col-span-3" : ""}`}>
              <StaggerItem><ServiceCard service={s} index={i} visual={visuals} /></StaggerItem>
            </div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
