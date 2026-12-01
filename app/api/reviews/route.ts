import { NextResponse } from "next/server";
import { validateReview } from "@/lib/review-schema";
import { createServiceClient } from "@/lib/supabase/service";
import { adminEmail, sendMail } from "@/lib/services/email";
import { newReviewAdminEmail } from "@/lib/services/review-emails";

// Best-effort in-memory rate limit (per server instance).
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const MAX = 3;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX;
}

/**
 * Client review submissions. Saved as unpublished testimonials (source "Website") and only shown
 * on the site after an admin approves them in /admin/reviews. The email is only sent to the agency
 * inbox for verification; it is never stored with the public review.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  // Spam protection: honeypot + minimum time on the form. Pretend success so bots learn nothing.
  if (typeof body.company_fax === "string" && body.company_fax.length > 0) return NextResponse.json({ ok: true });
  const started = Number(body.started_at);
  if (!started || Date.now() - started < 4000) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });

  const { data, errors, ok } = validateReview(body);
  if (!ok) return NextResponse.json({ error: "Please check the highlighted fields.", fields: errors }, { status: 422 });

  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from("testimonials").insert({
      quote: data.quote,
      name: data.name,
      role: data.business || null,
      website: data.website || null,
      source: "Website",
      rating: data.rating,
      consent_on_file: data.consent,
      is_published: false,
    });
    if (error) throw error;

    const to = adminEmail();
    if (to) await sendMail({ to, replyTo: data.email, ...newReviewAdminEmail(data) });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[reviews] insert failed", e);
    return NextResponse.json({ error: "Something went wrong on our side. Please try again shortly." }, { status: 500 });
  }
}
