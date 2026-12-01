import "server-only";
import { createClient } from "@supabase/supabase-js";
import { testimonials as staticTestimonials, type Testimonial } from "@/lib/data/testimonials";

/**
 * Approved client reviews: genuine ones from lib/data/testimonials.ts plus reviews submitted on /review
 * and approved in /admin/reviews. Row Level Security only returns published rows to the public client.
 */
export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  const fromCode = staticTestimonials;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fromCode;
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase
      .from("testimonials")
      .select("quote,name,role,source,rating,is_verified,website,created_at")
      .eq("is_published", true)
      .order("sort", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !data) return fromCode;
    const fromDb: Testimonial[] = data.map((r) => ({
      quote: r.quote,
      name: r.name,
      role: r.role ?? undefined,
      source: r.source ?? undefined,
      rating: r.rating ?? undefined,
      verified: r.is_verified === true,
      website: r.website ?? undefined,
      date: r.created_at ?? undefined,
    }));
    // Real reviews replace the development placeholder.
    return fromDb.length ? [...fromCode.filter((t) => !t.placeholder), ...fromDb] : fromCode;
  } catch {
    return fromCode;
  }
}
