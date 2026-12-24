import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Preloader } from "@/components/motion/Preloader";
import { site } from "@/lib/site";
import { VisitTracker } from "@/components/sections/VisitTracker";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  url: site.url,
  logo: `${site.url}/images/primewave-mark.png`,
  founder: { "@type": "Person", name: site.founder.name, jobTitle: site.founder.role },
  areaServed: ["GB", "US", "Worldwide"],
  sameAs: Object.values(site.social).filter(Boolean),
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      <Preloader />
      <SmoothScroll />
      <Cursor />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <VisitTracker />
      <WhatsAppFloat />
    </>
  );
}
