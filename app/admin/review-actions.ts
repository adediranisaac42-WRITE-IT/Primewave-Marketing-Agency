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
