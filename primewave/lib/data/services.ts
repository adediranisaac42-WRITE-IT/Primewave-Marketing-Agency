export type IconKey =
  | "megaphone" | "cart" | "users" | "mail" | "monitor" | "compass"
  | "target" | "chart" | "heart" | "layers" | "gauge" | "handshake"
  | "search" | "lightbulb" | "rocket" | "refresh";

export type Service = {
  slug: string;
  href: string;
  title: string;
  short: string;
  icon: IconKey;
  photo?: string; // optional photo shown in the service visual
  headline: string;
  intro: string;
  marketplaceUrl?: string; // external marketplace gig link
  items: string[];
  challenges: string[];
  solutions: { title: string; body: string }[];
  process: { title: string; body: string }[];
  portfolioCategory: PortfolioCategory;
  faqs: { q: string; a: string }[];
};

export type PortfolioCategory =
  | "Website Development"
  | "Shopify & E-commerce"
  | "Digital Marketing"
  | "CRM & Automation";

const standardProcess = [
  { title: "Discover", body: "We review your business, audience, current performance and the goals that matter most." },
  { title: "Strategize", body: "You receive a clear, prioritised plan with scope, timelines and how success will be measured." },
  { title: "Implement", body: "We execute the agreed work with regular updates and full transparency." },
  { title: "Optimize", body: "We review performance, learn from the data and refine for continued improvement." },
];

export const services: Service[] = [
  {
    slug: "digital-marketing",
    href: "/services/digital-marketing",
    title: "Digital Marketing",
    short: "Reach the right audience with SEO, social, content and paid campaigns built around measurable goals.",
    icon: "megaphone",
    photo: "/images/services/digital-marketing.jpg",
    headline: "Marketing that attracts the customers you actually want.",
    intro:
      "We plan and run digital marketing that connects your brand with qualified audiences — combining organic visibility, social presence, content and paid media into one coherent strategy.",
    items: ["SEO", "Social Media Marketing", "Content Strategy", "Paid Advertising", "Influencer Marketing", "Marketing Research"],
    challenges: [
      "Traffic that doesn't turn into enquiries or sales",
      "Ad spend without clear return",
      "Inconsistent social media presence",
      "Low visibility in search results",
    ],
    solutions: [
      { title: "Search Engine Optimisation", body: "Technical, on-page and content SEO to grow sustainable organic traffic." },
      { title: "Paid Advertising", body: "Meta and Google campaigns structured around audience, creative testing and conversion tracking." },
      { title: "Social & Content", body: "Content calendars and creative direction that keep your brand consistent and engaging." },
      { title: "Influencer & Research", body: "Creator partnerships and market research that sharpen positioning and reach." },
    ],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [
      { q: "Which advertising platforms do you manage?", a: "We primarily work with Meta (Facebook & Instagram), Google and TikTok, chosen based on where your audience is." },
      { q: "How soon will I see results?", a: "Paid campaigns can generate data within weeks; SEO is a longer-term investment. We agree realistic milestones before starting." },
    ],
  },
  {
    slug: "ecommerce-growth",
    href: "/services/ecommerce-growth",
    title: "E-commerce Growth",
    short: "Shopify builds, redesigns, audits and conversion optimisation for stores ready to scale.",
    icon: "cart",
    photo: "/images/services/ecommerce-growth.jpg",
    headline: "Shopify stores engineered to convert.",
    intro:
      "From new store builds to detailed conversion audits, we help e-commerce brands, Shopify merchants and dropshipping businesses turn visitors into repeat customers.",
    items: [
      "Shopify Store Development", "Shopify Redesign", "Shopify Management", "Conversion Rate Optimization",
      "Product Research", "Product Listing", "E-commerce SEO", "Store Auditing",
    ],
    challenges: [
      "Visitors browse but don't buy",
      "Slow store speed and poor mobile experience",
      "Weak product pages and unclear trust signals",
      "Unfocused catalogue or product selection",
    ],
    solutions: [
      { title: "Store Development & Redesign", body: "Clean, fast, brand-led Shopify stores built for mobile shoppers." },
      { title: "Conversion Audits", body: "Page-by-page reviews of your funnel with prioritised, actionable recommendations." },
      { title: "Product Research & Listing", body: "Data-led product selection and persuasive, SEO-friendly product pages." },
      { title: "Ongoing Management", body: "Day-to-day store management so you can focus on growing the business." },
    ],
    process: standardProcess,
    portfolioCategory: "Shopify & E-commerce",
    faqs: [
      { q: "Do you specialise in Shopify?", a: "Yes. Shopify is our core e-commerce platform — builds, redesigns, audits, apps and ongoing management." },
      { q: "Do you work with dropshipping stores?", a: "Yes. We help dropshipping businesses with product research, store setup, listings and conversion improvements." },
    ],
  },
  {
    slug: "crm-solutions",
    href: "/crm-solutions",
    title: "CRM Solutions",
    short: "Implement and optimise CRM systems that organise leads, automate follow-up and grow retention.",
    icon: "users",
    photo: "/images/services/crm-solutions.jpg",
    headline: "Customer relationships, systemised.",
    intro: "See our dedicated CRM Solutions page for the full picture.",
    items: [
      "CRM Implementation", "CRM Configuration", "Customer Database Management", "Lead Generation and Management",
      "Sales Pipeline Management", "Customer Segmentation", "Marketing Automation", "Customer Journey Management",
      "Customer Support Management", "Customer Retention", "Customer Loyalty Systems", "CRM Analytics and Reporting",
      "CRM Integration and Optimization",
    ],
    challenges: [], solutions: [], process: standardProcess, portfolioCategory: "CRM & Automation", faqs: [],
  },
  {
    slug: "email-sms-marketing",
    href: "/services/email-sms-marketing",
    title: "Email & SMS Marketing",
    short: "Klaviyo flows and campaigns that recover revenue and turn first-time buyers into loyal customers.",
    icon: "mail",
    photo: "/images/services/email-sms-marketing.jpg",
    headline: "Retention marketing that works while you sleep.",
    intro:
      "We design and manage Klaviyo email and SMS programmes — automated flows and campaigns that welcome, recover, re-engage and retain your customers.",
    items: [
      "Klaviyo Setup", "Email Campaign Management", "Welcome Automation", "Abandoned Cart Flows",
      "Post-Purchase Automation", "Win-Back Campaigns", "Newsletter Design", "SMS Marketing", "Retention Marketing",
    ],
    challenges: [
      "Abandoned carts with no recovery sequence",
      "An email list that is rarely used",
      "Low repeat-purchase rate",
      "Generic newsletters that don't get opened",
    ],
    solutions: [
      { title: "Klaviyo Setup", body: "Account, list, signup form and integration setup done properly from day one." },
      { title: "Automated Flows", body: "Welcome, abandoned cart, browse abandonment, post-purchase and win-back flows." },
      { title: "Campaigns & Design", body: "On-brand newsletters and campaigns planned around your promotional calendar." },
      { title: "SMS & Retention", body: "Compliant SMS marketing and segmentation that rewards your best customers." },
    ],
    process: standardProcess,
    portfolioCategory: "CRM & Automation",
    faqs: [
      { q: "Do you work with platforms other than Klaviyo?", a: "Klaviyo is our primary platform for e-commerce, but we can advise on alternatives where they suit your business better." },
      { q: "Can you take over an existing Klaviyo account?", a: "Yes. We'll audit what's already in place, then improve or rebuild flows as needed." },
    ],
  },
  {
    slug: "website-development",
    href: "/services/website-development",
    title: "Website Design & Development",
    short: "Fast, responsive business and e-commerce websites designed to build trust and drive action.",
    icon: "monitor",
    photo: "/images/services/website-development.jpg",
    headline: "Websites that look premium and perform even better.",
    intro:
      "We design and build business websites, e-commerce stores and landing pages that are fast, accessible, mobile-first and built around conversion.",
    items: [
      "Business Website Development", "E-commerce Website Development", "Shopify Website Design", "Website Redesign",
      "Landing Page Development", "Responsive Web Design", "Website Optimization", "Website Maintenance",
    ],
    challenges: [
      "An outdated website that undermines credibility",
      "Poor mobile experience",
      "Slow load times hurting SEO and conversions",
      "No clear path from visitor to enquiry",
    ],
    solutions: [
      { title: "Business Websites", body: "Professional websites that clearly communicate what you do and why it matters." },
      { title: "E-commerce & Shopify", body: "Online stores designed for smooth browsing and confident checkout." },
      { title: "Landing Pages", body: "Focused, high-converting pages for campaigns and launches." },
      { title: "Optimisation & Care", body: "Speed, SEO and accessibility improvements plus ongoing maintenance." },
    ],
    process: standardProcess,
    portfolioCategory: "Website Development",
    faqs: [
      { q: "Which platforms do you build on?", a: "Shopify for e-commerce, plus modern custom builds (Next.js) and Wix where they fit the project." },
      { q: "Will my website work on mobile?", a: "Every site we build is fully responsive and tested across phones, tablets and desktops." },
    ],
  },
  {
    slug: "growth-strategy",
    href: "/services/growth-strategy",
    title: "Business Growth Strategy",
    short: "Research-led strategy that clarifies your market, your competitors and your next move.",
    icon: "compass",
    photo: "/images/services/growth-strategy.jpg",
    headline: "Clarity on where to grow — and how.",
    intro:
      "We help founders and growing businesses make better decisions with competitor analysis, market research and practical digital growth strategies.",
    items: [
      "Competitor Analysis", "Marketing Research", "Customer Acquisition Strategy",
      "Digital Growth Strategy", "Conversion Optimization", "Business Consulting",
    ],
    challenges: [
      "Unclear positioning against competitors",
      "Growth that has plateaued",
      "Too many channels, not enough focus",
      "Decisions made without data",
    ],
    solutions: [
      { title: "Competitor Analysis", body: "A structured view of your competitors' positioning, offers and channels." },
      { title: "Acquisition Strategy", body: "The right channels and messages to reach your most valuable customers." },
      { title: "Growth Roadmaps", body: "A prioritised 90-day plan that connects activity to business outcomes." },
      { title: "Consulting", body: "Ongoing strategic support as your business evolves." },
    ],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [
      { q: "Can I request a custom strategy?", a: "Yes. Every strategy is built around your business, market and goals — nothing is off-the-shelf." },
    ],
  },
  {
    slug: "shopify-cro-store-audit",
    href: "/services/shopify-cro-store-audit",
    title: "Shopify CRO Store Audit",
    short: "A complete Shopify CRO audit to find what is holding back conversions, sales and trust on your store.",
    icon: "gauge",
    photo: "/images/services/shopify-cro-store-audit.jpg",
    headline: "Find what is blocking your sales.",
    intro: "A complete Shopify CRO audit to identify the issues affecting your store's conversions, sales, trust and user experience.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/do-conversion-rate-optimization-cro-audit-shopify-cro-for-shopify-your-store",
    items: ["Homepage and store structure audit", "Product page review", "Mobile speed and UX", "Cart and checkout analysis", "Trust and conversion optimisation"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Shopify & E-commerce",
    faqs: [],
  },
  {
    slug: "social-media-content-creation",
    href: "/services/social-media-content-creation",
    title: "Social Media Content Creation",
    short: "Social media management and content creation for brands and online stores.",
    icon: "megaphone",
    photo: "/images/services/social-media-content-creation.jpg",
    headline: "Content that keeps your brand in front of buyers.",
    intro: "Social media management and content creation for brands and online stores: posts, reels, stories and monthly reports.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/be-your-social-media-manager-social-media-marketing-manager",
    items: ["Posts", "Reels", "Stories", "Monthly reports"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [],
  },
  {
    slug: "on-page-seo-geo-aeo",
    href: "/services/on-page-seo-geo-aeo",
    title: "On-Page SEO, GEO & AEO",
    short: "On-page SEO, GEO and AEO optimisation for WordPress, Shopify and Wix websites.",
    icon: "search",
    headline: "Be found in search and AI answers.",
    intro: "On-page SEO, GEO and AEO optimisation for WordPress, Shopify and Wix websites.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/do-on-page-seo-geo-aeo-optimization-for-wordpress-shopify-wix-website",
    items: ["On-page SEO", "GEO optimisation", "AEO optimisation"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [],
  },
  {
    slug: "social-media-management",
    href: "/services/social-media-management",
    title: "Social Media Management",
    short: "Professional social media marketing management and content creation.",
    icon: "rocket",
    headline: "Social media run professionally, end to end.",
    intro: "Professional social media marketing management and content creation.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/be-your-professional-social-media-marketing-manager-and-content-creator",
    items: ["Social media marketing management", "Content creation"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [],
  },
  {
    slug: "crowdfunding-campaign-promotion",
    href: "/services/crowdfunding-campaign-promotion",
    title: "Crowdfunding Campaign Promotion",
    short: "Promotion for GoFundMe, Kickstarter and Indiegogo crowdfunding campaigns.",
    icon: "heart",
    headline: "Promote your crowdfunding campaign.",
    intro: "Promotion for your GoFundMe, Kickstarter or Indiegogo crowdfunding campaign.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/promote-your-gofundme-kickstarter-indiegogo-crowdfunding-campaign",
    items: ["GoFundMe promotion", "Kickstarter promotion", "Indiegogo promotion"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Digital Marketing",
    faqs: [],
  },
  {
    slug: "tiktok-shop-setup-marketing",
    href: "/services/tiktok-shop-setup-marketing",
    title: "TikTok Shop Setup & Marketing",
    short: "TikTok Shop setup and integration, dropshipping fixes, TikTok Shop marketing and ads.",
    icon: "cart",
    headline: "Set up and sell on TikTok Shop.",
    intro: "TikTok Shop setup and integration, fixing TikTok dropshipping, TikTok Shop marketing and TikTok Shop ads.",
    marketplaceUrl: "https://www.fiverr.com/paulshadrack/setup-tiktok-shop-fix-tiktok-dropshipping-tiktok-shop-marketing-tiktok-shop-ads",
    items: ["TikTok Shop setup", "TikTok Shop integration", "TikTok Shop ads"],
    challenges: [],
    solutions: [],
    process: standardProcess,
    portfolioCategory: "Shopify & E-commerce",
    faqs: [],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
