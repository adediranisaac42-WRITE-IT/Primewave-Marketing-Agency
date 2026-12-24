import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") ?? "/audit";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/audit";
  if (code) {
    try {
      const supabase = await createClient();
      await supabase.auth.exchangeCodeForSession(code);
    } catch {
      // Fall through: the user lands on the audit page without a session.
    }
  }
  return NextResponse.redirect(new URL(safeNext, request.url));
}
