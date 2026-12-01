export type ReviewInput = {
  name: string;
  email: string;
  business: string;
  website: string;
  rating: number;
  quote: string;
  consent: boolean;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared validation for the client review form — runs in the browser for UX and again on the server. */
export function validateReview(d: Partial<Record<keyof ReviewInput, unknown>>) {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const data: ReviewInput = {
    name: s(d.name),
    email: s(d.email).toLowerCase(),
    business: s(d.business),
    website: s(d.website),
    rating: Number(d.rating),
    quote: s(d.quote),
    consent: d.consent === true || d.consent === "on" || d.consent === "true",
  };
  const errors: Partial<Record<keyof ReviewInput, string>> = {};
  if (data.name.length < 2 || data.name.length > 120) errors.name = "Please enter your name.";
  if (!EMAIL.test(data.email) || data.email.length > 200) errors.email = "Please enter a valid email address.";
  if (data.business.length > 160) errors.business = "Business name is too long.";
  if (data.website) {
    const u = /^https?:\/\//i.test(data.website) ? data.website : `https://${data.website}`;
    try {
      const url = new URL(u);
      if (!url.hostname.includes(".")) throw new Error("bad host");
      data.website = url.toString();
    } catch { errors.website = "Please enter a valid website address."; }
    if (data.website.length > 300) errors.website = "Website address is too long.";
  }
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) errors.rating = "Please choose a star rating.";
  if (data.quote.length < 20) errors.quote = "Please write a little more (at least 20 characters).";
  if (data.quote.length > 2000) errors.quote = "Please keep your review under 2,000 characters.";
  if (!data.consent) errors.consent = "Please confirm we can show your review on our website.";
  return { data, errors, ok: Object.keys(errors).length === 0 };
}
