import { NextResponse } from "next/server";
import { runMiniAudit } from "@/lib/audit/check";
import { FREE_PREVIEW_CHECKS, isSignedIn } from "@/lib/audit/access";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { url?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.url !== "string" || body.url.length > 300) {
    return NextResponse.json({ error: "Please enter a website address." }, { status: 400 });
  }
  const result = await runMiniAudit(body.url);
  if ("error" in result) return NextResponse.json(result, { status: 422 });

  const signedIn = await isSignedIn();
  if (signedIn) return NextResponse.json({ ...result, signedIn, locked: 0 });

  // Free preview only: the server withholds the remaining checks until sign-in.
  const checks = result.checks.slice(0, FREE_PREVIEW_CHECKS);
  return NextResponse.json({
    ...result,
    checks,
    signedIn,
    locked: result.checks.length - checks.length,
  });
}
