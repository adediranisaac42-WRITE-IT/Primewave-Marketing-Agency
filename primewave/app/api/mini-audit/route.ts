import { NextResponse } from "next/server";
import { runSiteAudit } from "@/lib/audit/site";

export const runtime = "nodejs";
export const maxDuration = 30;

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
  const result = await runSiteAudit(body.url);
  if ("error" in result) return NextResponse.json(result, { status: 422 });
  return NextResponse.json(result);
}
