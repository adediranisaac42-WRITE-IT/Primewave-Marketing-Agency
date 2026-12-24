export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  source?: string; // e.g. "Fiverr", "Google"
  rating?: number;
  placeholder?: boolean;
};

/**
 * ADD GENUINE CLIENT TESTIMONIALS HERE (e.g. copied word-for-word from Fiverr reviews, with the client's name as shown).
 * While this is empty, a clearly marked placeholder appears in development only, and the section is hidden in production.
 */
const genuine: Testimonial[] = [
  {
    quote: "Paul was beyond my expectations. His work is impressive, I was in tears when I saw what he created in my website. Words cannot describe how grateful I am. He took my idea to another level. Now my store has the flow from page to page, and my collections catch the interest of my customers. He created a pop-up email request with my discount for the first shopper and an email request for LUCHYS GOODIES STORE members, festive music and a video, he change the Theme and made my store more enjoyable. Thank you Paul for all you have done. God bless your business and give you long life to enjoy your prosperous life.",
    name: "Lana Gonzalez",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "He did a very good job. The website looks much better, and he was always quick to respond to my messages. Overall, he was very helpful throughout the process, and I'm really pleased with the improvements he made to my website.",
    name: "Ddopeywarrior960",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "He truely blew my mind away with this result, he knew I was on a tight budget but made it work and was very polite about everything and patient, honestly the best I’ve seen",
    name: "Jordi_chills",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "He did everything and more than I asked for he was super reliable and patient with me 10/10 the best",
    name: "Jordi_chills",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "Great job really surprised how professional his work is",
    name: "Jordi_chills",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "J'avais besoin d'un audit de ma boutique en ligne récemment lancée. Il a livré un travail de qualité, avec de belles recommandations. Je suis plus que satisfait.",
    name: "Jumetio",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "Good work. Audited my website thoroughly and gave me clear issues to tackle with priorities. He was very cooperative polite and friendly. Has hand held to guide me to resolve things",
    name: "Aabdulaz29",
    source: "Fiverr",
    rating: 5,
  },
  {
    quote: "Thorough and professional work. Paul surface real issues backed by evidence. His findings are specific and actionable, with a realistic prioritization roadmap. Solid methodology and clear recommendations. Highly recommended",
    name: "Aabdulaz29",
    source: "Fiverr",
    rating: 5,
  },
];

const devPlaceholder: Testimonial[] = [
  {
    quote: "DEVELOPMENT PLACEHOLDER — add a real client review in lib/data/testimonials.ts. This text never appears in production.",
    name: "Placeholder Client",
    source: "Not published",
    placeholder: true,
  },
];

export const testimonials: Testimonial[] =
  genuine.length > 0 ? genuine : process.env.NODE_ENV === "production" ? [] : devPlaceholder;
