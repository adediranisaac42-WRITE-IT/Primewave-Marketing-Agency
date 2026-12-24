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
