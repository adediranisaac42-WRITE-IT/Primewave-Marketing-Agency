import { NextResponse } from "next/server";
import { normaliseUrl } from "@/lib/audit/check";
import { runSpeedTest } from "@/lib/audit/speed";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  let body: { url?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const url = typeof body.url === "string" ? normaliseUrl(body.url) : null;
  if (!url) return NextResponse.json({ error: "Please enter a valid website address." }, { status: 400 });
  const result = await runSpeedTest(url.toString());
  if ("error" in result) return NextResponse.json(result, { status: 422 });
  return NextResponse.json(result);
}
