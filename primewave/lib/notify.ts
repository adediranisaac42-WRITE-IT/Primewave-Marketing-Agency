type LeadAlert = {
  full_name: string;
  email: string;
  service?: string | null;
  budget?: string | null;
  business_name?: string | null;
  website_url?: string | null;
  message?: string | null;
};

/**
 * Emails the owner each new enquiry or audit request through Resend.
 * Does nothing unless RESEND_API_KEY and NOTIFY_EMAIL are set, and never throws,
 * so a failed email can't stop a lead from being saved.
 */
export async function sendLeadAlert(lead: LeadAlert): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  const from = process.env.NOTIFY_FROM ?? "PrimeWave <onboarding@resend.dev>";
  const rows: [string, string | null | undefined][] = [
    ["Name", lead.full_name],
    ["Email", lead.email],
    ["Service", lead.service],
    ["Budget", lead.budget],
    ["Business", lead.business_name],
    ["Website", lead.website_url],
    ["Message", lead.message],
  ];
  const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);
  const html = `<h2>New lead from primewavemarketing.agency</h2><table cellpadding="6">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${esc(String(v))}</td></tr>`)
    .join("")}</table>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: lead.email, subject: `New lead: ${lead.full_name} (${lead.service ?? "enquiry"})`, html }),
    });
    if (!res.ok) console.error("[notify] Resend returned", res.status);
  } catch (e) {
    console.error("[notify] email failed", e);
  }
}
