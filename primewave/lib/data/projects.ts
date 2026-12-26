import type { PortfolioCategory } from "./services";

export type Project = {
  slug: string;
  title: string;
  category: PortfolioCategory;
  description: string;
  technologies: string[];
  images: string[]; // paths in /public, e.g. "/images/projects/store-1.jpg"
  url?: string; // live project link (optional)
  /** Placeholders render only in development so nothing fabricated reaches production. */
  placeholder?: boolean;
};

export const portfolioCategories: PortfolioCategory[] = [
  "Website Development",
  "Shopify & E-commerce",
  "Digital Marketing",
  "CRM & Automation",
];

/**
 * ADD REAL PROJECTS HERE.
 * Only publish work you have permission to show. Remove `placeholder: true` items once real ones exist.
 */
const realProjects: Project[] = [
  {
    slug: "social-media-manager-content-creator",
    title: "Social Media Manager & Content Creator",
    category: "Digital Marketing",
    description: "Social media management and content creation for brands and online stores: posts, reels, stories and monthly reports.",
    technologies: ["Social media", "Content creation", "Monthly reporting"],
    images: ["/images/projects/social-media-manager-cover.jpg"],
  },
  {
    slug: "shopify-cro-store-audit",
    title: "Shopify CRO Store Audit & Optimization",
    category: "Shopify & E-commerce",
    description: "Shopify store audit and conversion optimization: homepage and store structure, product pages, mobile speed, cart and checkout, and a prioritised optimization roadmap.",
    technologies: ["Shopify", "Conversion rate optimization", "Store audit"],
    images: ["/images/projects/shopify-cro-audit-cover.jpg"],
  },
  {
    slug: "smart-home-accessories-market-research",
    title: "Smart Home Accessories Market Research",
    category: "Shopify & E-commerce",
    description: "Market research and product selection report for a smart home accessories store: five product categories, 50 best-selling products and a plan for sourcing and listing them.",
    technologies: ["Market research", "Product selection", "Dropshipping plan"],
    images: ["/images/projects/smart-home-accessories-market-research-cover.jpg"],
  },
  {
    slug: "chaoticgnomes-etsy-shop-audit",
    title: "ChaoticGnomes Etsy Shop Audit",
    category: "Shopify & E-commerce",
    description: "A shop review for a handmade Etsy store, covering its live banner, listings, reviews and brand story, with a prioritised list of improvements.",
    technologies: ["Etsy", "Shop audit", "Brand story"],
    images: ["/images/projects/chaoticgnomes-etsy-shop-audit-cover.jpg"],
  },
  {
    slug: "roadready-website-audit",
    title: "RoadReady Website Audit",
    category: "Website Development",
    description: "A Shopify website audit covering performance, trust and conversion, with prioritised fixes for the store.",
    technologies: ["Shopify", "Performance", "Conversion review"],
    images: ["/images/projects/roadready-website-audit-cover.jpg"],
  },
  {
    slug: "everyday-finds-store-audit",
    title: "Everyday Finds Store Audit",
    category: "Shopify & E-commerce",
    description: "A store audit combining PageSpeed Insights results with a page-by-page review, recommending product content fixes, gallery clean-up and trust signals.",
    technologies: ["Shopify", "PageSpeed Insights", "Product content"],
    images: ["/images/projects/everyday-finds-store-audit-cover.jpg"],
  },
  {
    slug: "oui-the-people-store-audit",
    title: "OUI the People Store, Speed & Conversion Audit",
    category: "Shopify & E-commerce",
    description: "A review of a Shopify store's speed and shopping journey, from homepage to checkout, with a prioritised plan to grow sales.",
    technologies: ["Shopify", "Speed", "Checkout journey"],
    images: ["/images/projects/oui-the-people-store-audit-cover.jpg"],
  },
  {
    slug: "white-ribbon-boutique-website-audit",
    title: "White Ribbon Boutique Website Audit & Growth Plan",
    category: "Website Development",
    description: "A website audit for a Shopify boutique: what is working, what is costing sales, site speed results and a step-by-step growth plan.",
    technologies: ["Shopify", "Site speed", "Growth plan"],
    images: ["/images/projects/white-ribbon-boutique-website-audit-cover.jpg"],
  },
  {
    slug: "jordi-chills-klaviyo-email-design",
    title: "Jordi Chills Klaviyo Email System",
    category: "CRM & Automation",
    description: "Automated Klaviyo flows for welcome, abandoned cart, browse abandonment and winback, plus a Black Friday campaign and on-brand email designs.",
    technologies: ["Klaviyo", "Email automation", "Email design"],
    images: ["/images/projects/jordi-chills-klaviyo-email-design-cover.jpg"],
  },
  {
    slug: "primewave-agency-case-study",
    title: "Primewave Agency Case Study Portfolio",
    category: "Digital Marketing",
    description: "A collection of Primewave Marketing Agency case studies showing the strategy behind our client work.",
    technologies: ["Case studies", "Digital marketing", "Strategy"],
    images: ["/images/projects/primewave-agency-case-study-cover.jpg"],
  },
  {
    slug: "luchys-goodies-store-audit",
    title: "Luchys Goodies Store Audit & Growth Report",
    category: "Shopify & E-commerce",
    description: "A conversion, desktop experience, PageSpeed and SEO audit of a Shopify store, with recommendations for growth.",
    technologies: ["Shopify", "Conversion", "SEO", "PageSpeed"],
    images: ["/images/projects/luchys-goodies-store-audit-cover.jpg"],
  },
  {
    slug: "petgrove-conversion-audit",
    title: "PetGrove Full-Store Conversion Audit",
    category: "Shopify & E-commerce",
    description: "A full-store conversion audit covering positioning, homepage, collections, product pages, cart and checkout, trust and mobile, with recommendations.",
    technologies: ["Conversion audit", "UX", "Mobile", "SEO"],
    images: ["/images/projects/petgrove-conversion-audit-cover.jpg"],
  },
  {
    slug: "nubia-house-creative",
    title: "Nubia House Promotional Banner",
    category: "Digital Marketing",
    description: "A promotional banner for an African art and home décor store, designed to invite visitors to discover its pieces.",
    technologies: ["Promotional design", "Banner", "Brand design"],
    images: ["/images/projects/nubia-house-creative.jpg"],
  },
  {
    slug: "petgrove-marketing-creatives",
    title: "PetGrove Marketing Creatives",
    category: "Digital Marketing",
    description: "A set of pet store promotional creatives: a best sellers campaign, a welcome message and cart reminders for online shoppers.",
    technologies: ["Promotional design", "Email creative", "Social creative"],
    images: [
      "/images/projects/petgrove-campaign-best-sellers.jpg",
      "/images/projects/petgrove-campaign-welcome.jpg",
      "/images/projects/petgrove-campaign-welcome-alt.jpg",
      "/images/projects/petgrove-campaign-cart.jpg",
      "/images/projects/petgrove-campaign-cart-alt.jpg",
      "/images/projects/petgrove-campaign-fountain.jpg",
    ],
  },
];

const devPlaceholders: Project[] = portfolioCategories.map((category, i) => ({
  slug: `placeholder-${i + 1}`,
  title: `[Placeholder] ${category} project`,
  category,
  description: "Development placeholder — replace with a genuine project, screenshots and an approved description.",
  technologies: ["Replace", "With", "Real stack"],
  images: [],
  placeholder: true,
}));

export const projects: Project[] =
  realProjects.length > 0 || process.env.NODE_ENV === "production" ? realProjects : devPlaceholders;
