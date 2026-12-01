"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

const uuid = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return /^[0-9a-f-]{36}$/i.test(s) ? s : null;
};

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/reviews");
}

/** Approve (publish) or hide a client review. The database only allows publishing when consent is on file. */
export async function setReviewPublished(f: FormData) {
  const { supabase } = await requireAdmin();
  const id = uuid(f.get("id")); if (!id) return;
  const publish = f.get("publish") === "1";
  const { error } = await supabase.from("testimonials").update({ is_published: publish }).eq("id", id);
  refresh();
  redirect(error ? "/admin/reviews?error=consent" : `/admin/reviews?${publish ? "published" : "hidden"}=1`);
}

export async function deleteReview(f: FormData) {
  const { supabase } = await requireAdmin();
  const id = uuid(f.get("id")); if (!id) return;
  if (String(f.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") redirect("/admin/reviews?error=confirm");
  await supabase.from("testimonials").delete().eq("id", id);
  refresh();
  redirect("/admin/reviews?deleted=1");
}

/** Mark a review as coming from a confirmed, real client (shows a "Verified client" badge). */
export async function setReviewVerified(f: FormData) {
  const { supabase } = await requireAdmin();
  const id = uuid(f.get("id")); if (!id) return;
  const verified = f.get("verified") === "1";
  await supabase.from("testimonials").update({ is_verified: verified }).eq("id", id);
  refresh();
  redirect(`/admin/reviews?${verified ? "verified" : "unverified"}=1`);
}

/** Add, change or remove the link to the client's website/store. */
export async function setReviewWebsite(f: FormData) {
  const { supabase } = await requireAdmin();
  const id = uuid(f.get("id")); if (!id) return;
  const raw = String(f.get("website") ?? "").trim();
  let website: string | null = null;
  if (raw) {
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (!url.hostname.includes(".")) throw new Error("bad host");
      website = url.toString().slice(0, 300);
    } catch {
      redirect("/admin/reviews?error=website");
    }
  }
  await supabase.from("testimonials").update({ website }).eq("id", id);
  refresh();
  redirect("/admin/reviews?saved=1");
}
