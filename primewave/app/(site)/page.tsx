import { Hero } from "@/components/sections/Hero";
import { Capabilities } from "@/components/sections/Capabilities";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { Process } from "@/components/sections/Process";
import { ProjectsShowcase } from "@/components/sections/ProjectsShowcase";
import { Founder } from "@/components/sections/Founder";
import { Testimonials } from "@/components/sections/Testimonials";
import { CustomerVideos } from "@/components/sections/CustomerVideos";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { homeFaqs } from "@/lib/data/faqs";
import { site } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { title: `${site.name} | ${site.tagline}`, description: site.description, url: "/", siteName: site.name, type: "website", locale: "en_GB" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Capabilities />
      <AboutIntro />
      <ServicesGrid visuals />
      <WhyChoose />
      <Process />
      <ProjectsShowcase limit={4} />
      <Founder />
      <Testimonials />
      <CustomerVideos />
      <Faq items={homeFaqs} />
      <FinalCta />
    </>
  );
}
