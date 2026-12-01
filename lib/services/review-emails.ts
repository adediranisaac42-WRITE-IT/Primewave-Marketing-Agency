import "server-only";
import { esc } from "./email";
import { site } from "@/lib/site";
import type { ReviewInput } from "@/lib/review-schema";

/** Notification to the agency inbox when a client leaves a review (it waits for approval). */
export function newReviewAdminEmail(r: ReviewInput) {
  const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
  const subject = `New client review (${r.rating}/5) from ${r.name}: waiting for approval`;
  const html = `<!doctype html><html><body style="margin:0;background:#f3f5f9;font-family:Arial,Helvetica,sans-serif;color:#17243A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#080D16;padding:22px 28px"><span style="color:#ffffff;font-size:18px;font-weight:bold">Primewave</span>
<span style="color:#2F86FF;font-size:11px;letter-spacing:3px;margin-left:6px">MARKETING AGENCY</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 12px;font-size:20px;color:#080D16">New client review</h1>
<p style="margin:0 0 6px;font-size:20px;color:#F5A623">${stars}</p>
<p style="margin:0 0 18px;font-size:15px;line-height:1.6;white-space:pre-wrap">“${esc(r.quote)}”</p>
<p style="margin:0;font-size:14px"><strong>${esc(r.name)}</strong>${r.business ? ` · ${esc(r.business)}` : ""}</p>
${r.website ? `<p style="margin:4px 0 0;font-size:13px"><a href="${esc(r.website)}" style="color:#1D6FF2">${esc(r.website)}</a></p>` : ""}
<p style="margin:4px 0 0;font-size:13px;color:#6b7686">${esc(r.email)} (private, not shown on the site)</p>
<p style="margin:22px 0 0;font-size:13px;color:#6b7686">The review is hidden until you approve it. Tick <strong>Verified client</strong> if you worked with them, then go to <a href="${esc(site.url)}/admin/reviews" style="color:#1D6FF2">Admin → Reviews</a> to publish it.</p>
</td></tr>
<tr><td style="padding:18px 28px;background:#f7f8fb;font-size:12px;color:#6b7686">${esc(site.name)} · ${esc(site.tagline)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `New client review (${r.rating}/5), waiting for approval\n\n"${r.quote}"\n\n${r.name}${r.business ? ` · ${r.business}` : ""}\n${r.website ? `${r.website}\n` : ""}${r.email}\n\nApprove it at ${site.url}/admin/reviews`;
  return { subject, html, text };
}
