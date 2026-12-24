import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";

const COOKIE = "pw_vid";
const ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

/** Records one page view. Stores a random anonymous visitor ID from a cookie, never IP addresses. */
export async function POST(req: NextRequest) {
  let path = "/";
  try {
    const body = await req.json();
    if (typeof body.path === "string") path = body.path.slice(0, 300);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) {
    return new NextResponse(null, { status: 204 });
  }

  const existing = req.cookies.get(COOKIE)?.value;
  const visitorId = existing && ID_PATTERN.test(existing) ? existing : crypto.randomUUID();

  try {
    await createServiceClient().from("page_visits").insert({ visitor_id: visitorId, path });
  } catch {
    // Tracking must never break the page; ignore storage errors.
  }

  const res = new NextResponse(null, { status: 204 });
  if (visitorId !== existing) {
    res.cookies.set(COOKIE, visitorId, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return res;
}
